CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.admin_emails (email text PRIMARY KEY);
GRANT ALL ON public.admin_emails TO service_role;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_emails (email) VALUES ('vegekublackattack@gmail.com');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  pseudo text NOT NULL CHECK (char_length(pseudo) BETWEEN 1 AND 20),
  email text,
  balance bigint NOT NULL DEFAULT 100 CHECK (balance >= 0),
  pending_credit bigint NOT NULL DEFAULT 0,
  suspended boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX profiles_created_at_idx ON public.profiles (created_at DESC);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (pseudo, balance) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own profile or admin reads" ON public.profiles FOR SELECT TO authenticated
  USING (id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Players update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p text;
BEGIN
  p := left(btrim(coalesce(NEW.raw_user_meta_data->>'pseudo', '')), 20);
  IF p = '' THEN p := 'Joueur'; END IF;
  INSERT INTO public.profiles (id, pseudo, email) VALUES (NEW.id, p, NEW.email) ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user') ON CONFLICT DO NOTHING;
  IF EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(NEW.email)) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.casino_wins (
  id uuid PRIMARY KEY,
  pseudo text NOT NULL CHECK (char_length(pseudo) BETWEEN 1 AND 20),
  game text NOT NULL CHECK (char_length(game) BETWEEN 1 AND 60),
  stake bigint NOT NULL CHECK (stake BETWEEN 1 AND 100000000),
  profit bigint NOT NULL CHECK (profit BETWEEN 1 AND 100000000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX casino_wins_recent_idx ON public.casino_wins (created_at DESC, id DESC);
GRANT SELECT, INSERT ON public.casino_wins TO anon, authenticated;
GRANT DELETE ON public.casino_wins TO authenticated;
GRANT ALL ON public.casino_wins TO service_role;
ALTER TABLE public.casino_wins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads wins" ON public.casino_wins FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone reports a bounded win" ON public.casino_wins FOR INSERT TO anon, authenticated
  WITH CHECK (stake BETWEEN 1 AND 100000000 AND profit BETWEEN 1 AND 100000000);
CREATE POLICY "Admins delete wins" ON public.casino_wins FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.casino_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  multiplier integer NOT NULL DEFAULT 2,
  ends_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX casino_events_ends_at_idx ON public.casino_events (ends_at DESC);
GRANT SELECT ON public.casino_events TO anon, authenticated;
GRANT ALL ON public.casino_events TO service_role;
ALTER TABLE public.casino_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads events" ON public.casino_events FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.bj_live_tables (
  id integer PRIMARY KEY,
  version integer NOT NULL DEFAULT 0,
  state jsonb NOT NULL DEFAULT '{}'::jsonb,
  secret jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.bj_live_tables ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.bj_live_tables TO service_role;
INSERT INTO public.bj_live_tables (id) VALUES (1);

CREATE OR REPLACE FUNCTION public.claim_pending_credit()
RETURNS TABLE (balance bigint, suspended boolean) LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.profiles p SET balance = greatest(0, p.balance + p.pending_credit), pending_credit = 0
  WHERE p.id = auth.uid() RETURNING p.balance, p.suspended
$$;

CREATE OR REPLACE FUNCTION public.admin_adjust_credits(_user uuid, _delta bigint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _delta = 0 OR abs(_delta) > 100000000000 THEN RAISE EXCEPTION 'invalid amount'; END IF;
  UPDATE public.profiles SET pending_credit = pending_credit + _delta WHERE id = _user;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknown player'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.admin_set_suspended(_user uuid, _suspended boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _user = auth.uid() THEN RAISE EXCEPTION 'cannot suspend yourself'; END IF;
  UPDATE public.profiles SET suspended = _suspended WHERE id = _user;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknown player'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.admin_start_event(_minutes integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _minutes IS NULL OR _minutes < 1 OR _minutes > 1440 THEN RAISE EXCEPTION 'invalid duration'; END IF;
  INSERT INTO public.casino_events (multiplier, ends_at) VALUES (2, now() + make_interval(mins => _minutes));
END $$;

CREATE OR REPLACE FUNCTION public.admin_stop_event()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  UPDATE public.casino_events SET ends_at = now() WHERE ends_at > now();
END $$;

REVOKE EXECUTE ON FUNCTION public.claim_pending_credit(), public.admin_adjust_credits(uuid, bigint), public.admin_set_suspended(uuid, boolean), public.admin_start_event(integer), public.admin_stop_event() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_pending_credit(), public.admin_adjust_credits(uuid, bigint), public.admin_set_suspended(uuid, boolean), public.admin_start_event(integer), public.admin_stop_event() TO authenticated, service_role;
CREATE TABLE public.leaderboard_players (
  token_hash text PRIMARY KEY,
  pseudo text NOT NULL CHECK (char_length(pseudo) BETWEEN 2 AND 20),
  balance bigint NOT NULL DEFAULT 0 CHECK (balance BETWEEN 0 AND 1000000000000),
  best_win bigint NOT NULL DEFAULT 0 CHECK (best_win BETWEEN 0 AND 1000000000000),
  rounds integer NOT NULL DEFAULT 0 CHECK (rounds BETWEEN 0 AND 100000000),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX leaderboard_players_pseudo_idx ON public.leaderboard_players (lower(pseudo));
CREATE INDEX leaderboard_players_balance_idx ON public.leaderboard_players (balance DESC);
CREATE INDEX leaderboard_players_best_win_idx ON public.leaderboard_players (best_win DESC);
CREATE INDEX leaderboard_players_rounds_idx ON public.leaderboard_players (rounds DESC);
ALTER TABLE public.leaderboard_players ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.leaderboard_players TO service_role;
