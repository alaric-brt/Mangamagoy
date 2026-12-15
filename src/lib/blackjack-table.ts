// Règles de la table de Blackjack partagée : pur, sans base de données, pour être testé.
export type Card = { r: string; s: string };
export type SeatStatus = "bet" | "playing" | "stand" | "bust" | "natural";
export type Seat = { id: string; name: string; bet: number; hand: Card[]; status: SeatStatus; doubled: boolean; gain: number | null };
export type Past = { round: number; results: Record<string, { stake: number; gain: number }> };
export type TableState = { phase: "idle" | "betting" | "playing" | "done"; round: number; deadline: number; turn: number; seats: Seat[]; dealerUp: Card[]; dealer: Card[]; past: Past[] };
export type TableSecret = { deck: Card[]; hole: Card | null };

export const MAX_SEATS = 5;
export const BETTING_MS = 10_000;
export const TURN_MS = 20_000;
export const DONE_MS = 7_000;
export const MAX_BET = 10_000_000;

const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = ["♠", "♥", "♦", "♣"];

export function emptyTable(): TableState {
  return { phase: "idle", round: 1, deadline: 0, turn: -1, seats: [], dealerUp: [], dealer: [], past: [] };
}
export function normalize(raw: unknown): TableState {
  const s = raw as Partial<TableState> | null;
  return s && Array.isArray(s.seats) && typeof s.phase === "string" ? (s as TableState) : emptyTable();
}

export const value = (c: Card) => (c.r === "A" ? 11 : ["J", "Q", "K"].includes(c.r) ? 10 : Number(c.r));
export function score(hand: Card[]) {
  let t = hand.reduce((s, c) => s + value(c), 0);
  let aces = hand.filter((c) => c.r === "A").length;
  while (t > 21 && aces--) t -= 10;
  return t;
}

export function newDeck(rand: () => number): Card[] {
  const deck: Card[] = [];
  for (let d = 0; d < 4; d++) for (const s of SUITS) for (const r of RANKS) deck.push({ r, s });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
}

// Gain total rendu au joueur (mise comprise).
export function payout(seat: Seat, dealer: Card[]) {
  const d = score(dealer);
  const dNatural = dealer.length === 2 && d === 21;
  if (seat.status === "bust") return 0;
  if (seat.status === "natural") return dNatural ? seat.bet : Math.floor(seat.bet * 2.5);
  if (dNatural) return 0;
  const p = score(seat.hand);
  if (d > 21 || p > d) return seat.bet * 2;
  return p === d ? seat.bet : 0;
}

type Ctx = { state: TableState; secret: TableSecret; now: number; rand: () => number };
const draw = (c: Ctx) => {
  if (!c.secret.deck.length) c.secret.deck = newDeck(c.rand);
  return c.secret.deck.pop()!;
};

function finish(c: Ctx) {
  const st = c.state;
  const dealer = [...st.dealerUp, ...(c.secret.hole ? [c.secret.hole] : [])];
  if (st.seats.some((s) => s.status === "stand")) while (score(dealer) < 17) dealer.push(draw(c));
  st.dealer = dealer;
  st.dealerUp = dealer;
  c.secret.hole = null;
  const results: Past["results"] = {};
  for (const s of st.seats) {
    s.gain = payout(s, dealer);
    results[s.id] = { stake: s.bet, gain: s.gain };
  }
  st.past = [{ round: st.round, results }, ...st.past].slice(0, 30);
  st.phase = "done";
  st.turn = -1;
  st.deadline = c.now + DONE_MS;
}

function nextTurn(c: Ctx) {
  const st = c.state;
  const i = st.seats.findIndex((s, k) => k > st.turn && s.status === "playing");
  if (i < 0) return finish(c);
  st.turn = i;
  st.deadline = c.now + TURN_MS;
}

function deal(c: Ctx) {
  const st = c.state;
  if (c.secret.deck.length < 60) c.secret.deck = newDeck(c.rand);
  for (const s of st.seats) s.hand = [draw(c), draw(c)];
  st.dealerUp = [draw(c)];
  c.secret.hole = draw(c);
  st.dealer = [];
  for (const s of st.seats) s.status = score(s.hand) === 21 ? "natural" : "playing";
  st.phase = "playing";
  st.turn = -1;
  nextTurn(c);
}

// Fait avancer la table selon l'heure : distribution, tours expirés, nouvelle manche.
export function advance(c: Ctx) {
  const st = c.state;
  for (let guard = 0; guard < 10; guard++) {
    if (st.phase === "betting" && c.now >= st.deadline) deal(c);
    else if (st.phase === "playing" && c.now >= st.deadline) {
      const s = st.seats[st.turn];
      if (s) s.status = "stand";
      nextTurn(c);
    } else if (st.phase === "done" && c.now >= st.deadline) {
      Object.assign(st, { phase: "idle", round: st.round + 1, deadline: 0, turn: -1, seats: [], dealerUp: [], dealer: [] });
    } else return;
  }
}

export type Action = { id: string; name: string; action?: "bet" | "start" | "hit" | "stand" | "double" | undefined; bet?: number | undefined };

export function act(c: Ctx, a: Action): string | null {
  advance(c);
  const st = c.state;
  if (!a.action) return null;
  const mine = st.seats.findIndex((s) => s.id === a.id);
  const seat = st.seats[mine];
  if (a.action === "bet") {
    if (st.phase !== "idle" && st.phase !== "betting") return "Une manche est en cours : attends la suivante.";
    if (seat) return "Tu as déjà misé pour cette manche.";
    if (st.seats.length >= MAX_SEATS) return "La table est complète.";
    const bet = Math.floor(Number(a.bet));
    if (!Number.isFinite(bet) || bet < 1 || bet > MAX_BET) return "Mise invalide.";
    st.seats.push({ id: a.id, name: a.name, bet, hand: [], status: "bet", doubled: false, gain: null });
    if (st.phase === "idle") {
      st.phase = "betting";
      st.deadline = c.now + BETTING_MS;
    }
    return null;
  }
  if (a.action === "start") {
    if (st.phase !== "betting" || !seat) return "Rien à lancer pour l'instant.";
    deal(c);
    return null;
  }
  if (st.phase !== "playing" || !seat || st.turn !== mine) return "Ce n'est pas ton tour.";
  if (a.action === "hit") {
    seat.hand.push(draw(c));
    const sc = score(seat.hand);
    if (sc > 21) seat.status = "bust";
    if (sc >= 21) { if (sc === 21) seat.status = "stand"; nextTurn(c); }
    else st.deadline = c.now + TURN_MS;
  } else if (a.action === "stand") {
    seat.status = "stand";
    nextTurn(c);
  } else if (a.action === "double") {
    if (seat.hand.length !== 2 || seat.doubled) return "Tu ne peux doubler qu'avec tes deux premières cartes.";
    seat.bet *= 2;
    seat.doubled = true;
    seat.hand.push(draw(c));
    seat.status = score(seat.hand) > 21 ? "bust" : "stand";
    nextTurn(c);
  }
  return null;
}

// Ce que voit un joueur : jamais la carte cachée ni l'identifiant des autres.
export function view(st: TableState, id: string, now: number) {
  return {
    now,
    phase: st.phase,
    round: st.round,
    deadline: st.deadline,
    full: st.seats.length >= MAX_SEATS,
    dealer: st.phase === "done" ? st.dealer : st.dealerUp,
    seats: st.seats.map((s, i) => ({ name: s.name, bet: s.bet, hand: s.hand, status: s.status, gain: st.phase === "done" ? s.gain : null, turn: st.phase === "playing" && st.turn === i, you: s.id === id })),
    past: st.past.flatMap((p) => (p.results[id] ? [{ round: p.round, ...p.results[id] }] : [])),
  };
}
