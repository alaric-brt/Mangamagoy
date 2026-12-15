import { describe, expect, it } from "vitest";
import { act, emptyTable, payout, view, type Card, type Seat } from "@/lib/blackjack-table";

const c = (r: string): Card => ({ r, s: "♠" });
const seat = (hand: Card[], status: Seat["status"], bet = 10): Seat => ({ id: "a", name: "A", bet, hand, status, doubled: false, gain: null });
const ctx = (now = 0) => ({ state: emptyTable(), secret: { deck: [], hole: null }, now, rand: Math.random });

describe("blackjack partagé", () => {
  it("paie un blackjack naturel ×2,5", () => expect(payout(seat([c("A"), c("K")], "natural"), [c("9"), c("8")])).toBe(25));
  it("paie une victoire ×2 et rend la mise en cas d'égalité", () => {
    expect(payout(seat([c("10"), c("9")], "stand"), [c("10"), c("8")])).toBe(20);
    expect(payout(seat([c("10"), c("8")], "stand"), [c("10"), c("8")])).toBe(10);
  });
  it("perd la mise quand le joueur dépasse 21", () => expect(payout(seat([c("10"), c("9"), c("5")], "bust"), [c("10"), c("10"), c("5")])).toBe(0));
  it("limite la table à 5 joueurs", () => {
    const x = ctx();
    for (let i = 0; i < 5; i++) expect(act(x, { id: "p" + i, name: "P", action: "bet", bet: 5 })).toBeNull();
    expect(act(x, { id: "p9", name: "P", action: "bet", bet: 5 })).toMatch(/complète/);
  });
  it("cache la carte du croupier pendant la manche", () => {
    const x = ctx();
    act(x, { id: "a", name: "A", action: "bet", bet: 5 });
    act(x, { id: "a", name: "A", action: "start" });
    if (x.state.phase === "playing") expect(view(x.state, "a", 0).dealer).toHaveLength(1);
    expect(JSON.stringify(view(x.state, "b", 0))).not.toContain('"id"');
  });
});
