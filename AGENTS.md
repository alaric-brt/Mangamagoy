<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
## Casino presentation
- The casino is static HTML under public/casino, and the home route redirects there, because the games share classic browser scripts.
- Keep Tower rules in tower-rules.js and the big-win threshold in big-win-rules.js (browser-safe ES modules shared with tests), because the shown and paid values must agree.
- The big-win celebration is triggered from end() in commun.js so every game gets it.
- All crate and upgrade odds caps (legendary, exotic) live in car-rules.js and are tested in src/test/car-rules.test.js, because shown and drawn odds must agree.
- Sidebar icons are SVGs injected by js/nav-icons.js keyed on data-g, so the 18 HTML pages keep plain text links.
- Public self-reported virtual wins are stored in casino_wins, posted once by end() via casino-result and displayed by winners.js on every page; no losses or returned stakes enter the feed.
- The winner feed is public and not anti-cheat certified because game outcomes are browser-owned; API validation and RLS allow only bounded positive inserts and public reads, with no visitor updates/deletes.
- Winner history is paginated in batches of 50 and refreshed only while visible, to bound database reads as it grows.
- Big-win tiers (label per multiplier) live in big-win-rules.js next to the threshold; big-win.js only draws, so tests cover what players see.
- Game-area sizing overrides sit in the "Jeux en grand" block at the end of style.css, prefixed with .app so they win over apparence.css, which loads later.
- The admin area is the /admin React route; access is the admin role granted by the signup trigger from admin_emails, and every admin action is an RLS policy or has_role-checked RPC, so the UI gate is cosmetic.
- Slot special cells (wild, free spins, ×2, chest), their odds and payouts live in jeux/slots-rules.js and are tested in src/test/slots-rules.test.js; machine.js only draws and pays what evaluateSlots returns, and the legend is generated from the same constants.
- Free spins are stored in localStorage (orb-free) with their original stake and call end(0, gain) because nothing was paid; the feed and big-win celebration are raised separately against the offered stake.
- City drawings live in js/city-art.js (one function per building, shared by plot cards and the panorama) and are styled in ville.css; city-rules.js stays the only source of amounts.
- The database schema was rebuilt from call sites (the archive only held bj_live_tables); browser-owned balances mean players may update only pseudo and balance on their own profile, and admin credit changes go through pending_credit.
- Shared Rocket (/api/rocket) is stateless like roulette: one flight per fixed 40 s cycle, crash point from an HMAC of the flight number, cash-outs judged on the server clock; rules live in src/lib/rocket-rules.ts with tests, because shown and paid multipliers must agree.
- The leaderboard (/api/classement) stores self-reported scores keyed by a SHA-256 of the browser token in leaderboard_players, service-role only, with case-insensitive unique pseudos; scores are not anti-cheat because balances are browser-owned.
- Lobby layout (hero, featured games, full list) is rendered by js/jeux/index.js; the latest presentation overrides sit in the "Finitions 2" block at the very end of style.css, because later blocks must win over earlier ones.
- The React routes (/compte, /admin) take their colours and fonts from the tokens in src/styles.css, which mirror the casino's neon palette, so both parts look like one product.
- The whole site sits behind sign-in: /auth is the only sign-in/sign-up page, /compte and /admin live under src/routes/_authenticated/, and every casino HTML page loads js/auth-gate.js first in <head>, because static pages cannot use the router gate. The gate is a UI gate only; data stays protected by RLS.
- Sign-out always goes through the /deconnexion route (never by deleting the stored session in casino scripts), because the preview shares the session with the editor through the generated auth storage.
- The casino coin is the "BSP" coin: its look lives in the "Pièce BSP" block at the end of style.css (.coin, .cn) and big-win.js draws the same mark, so every coin shown carries the same branding.
