import { createFileRoute } from '@tanstack/react-router';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { winSchema } from '@/lib/wins-schema';

function publicClient() {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
  return createClient<Database>(process.env['SUPABASE_URL']!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
}
const headers = { 'Cache-Control': 'no-store' };
export const Route = createFileRoute('/api/winners')({
  server: { handlers: {
    GET: async ({ request }) => {
      const url = new URL(request.url);
      const page = Math.min(100000, Math.max(0, Math.floor(Number(url.searchParams.get('page')) || 0)));
      const { data, error } = await publicClient().from('casino_wins')
        .select('id,pseudo,game,profit,created_at').order('created_at', { ascending: false }).order('id', { ascending: false })
        .range(page * 50, page * 50 + 50);
      if (error) return Response.json({ error: 'Historique indisponible' }, { status: 503, headers });
      return Response.json({ wins: (data ?? []).slice(0, 50), more: (data ?? []).length > 50 }, { headers });
    },
    POST: async ({ request }) => {
      // Intentionally public, self-reported virtual game results; never private or verified financial data.
      const origin = request.headers.get('origin');
      if (origin !== new URL(request.url).origin) return Response.json({ error: 'Origine refusée' }, { status: 403 });
      const text = await request.text();
      if (text.length > 2048) return Response.json({ error: 'Résultat trop long' }, { status: 413 });
      let raw: unknown;
      try { raw = JSON.parse(text); } catch { return Response.json({ error: 'Résultat invalide' }, { status: 400 }); }
      const parsed = winSchema.safeParse(raw);
      if (!parsed.success) return Response.json({ error: 'Victoire invalide' }, { status: 400 });
      const { error } = await publicClient().from('casino_wins').insert(parsed.data);
      if (error && error.code !== '23505') return Response.json({ error: 'Enregistrement indisponible' }, { status: 503 });
      return Response.json({ ok: true }, { headers });
    },
  } },
});
