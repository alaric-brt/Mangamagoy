import { readFileSync, readdirSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";

const dir = "public/casino";
const gate = readFileSync(`${dir}/js/auth-gate.js`, "utf8");
function run() {
  const location = { target: null, replace(u) { this.target = u; } };
  new Function("localStorage", "location", gate)(localStorage, location);
  return location.target;
}

describe("casino access", () => {
  beforeEach(() => localStorage.clear());

  it("sends a visitor without an account session to the sign-in page", () => {
    expect(run()).toBe("/auth");
  });

  it("lets a signed-in player in", () => {
    localStorage.setItem("sb-abc-auth-token", JSON.stringify({ access_token: "a", refresh_token: "r" }));
    expect(run()).toBe(null);
  });

  it("guards every casino page before its content loads", () => {
    for (const f of readdirSync(dir).filter((n) => n.endsWith(".html"))) {
      const html = readFileSync(`${dir}/${f}`, "utf8");
      const at = html.indexOf('<script src="js/auth-gate.js"></script>');
      expect(at, f).toBeGreaterThan(-1);
      expect(at, f).toBeLessThan(html.indexOf("<body"));
    }
  });
});
