// Syncs the browser balance with the signed-in player's account, applies admin credits and suspension.
const tokenKey = () => Object.keys(localStorage).find(k => /^sb-.+-auth-token$/.test(k));
let cfg = null;
async function config() { if (!cfg) cfg = await (await fetch('/api/public/config')).json(); return cfg; }
async function session() {
  const k = tokenKey(); if (!k) return null;
  let s; try { s = JSON.parse(localStorage.getItem(k)); } catch { return null; }
  if (!s?.access_token) return null;
  if ((s.expires_at || 0) * 1000 < Date.now() + 60000) {
    const c = await config();
    const r = await fetch(c.url + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: c.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
    // A refused refresh means the session is over: back to the sign-in page.
    if (!r.ok) { if (r.status === 400 || r.status === 401 || r.status === 403) { localStorage.removeItem(k); location.replace('/auth'); } return null; }
    s = await r.json(); localStorage.setItem(k, JSON.stringify(s));
  }
  return s;
}
async function api(path, opts = {}) {
  const s = await session(); if (!s) return null;
  const c = await config();
  const r = await fetch(c.url + '/rest/v1/' + path, { ...opts, headers: { apikey: c.key, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  if (!r.ok) return null;
  return r.status === 204 ? true : r.json();
}
function lockOut() {
  if (document.getElementById('suspended-overlay')) return;
  const o = document.createElement('div'); o.id = 'suspended-overlay';
  o.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(5,5,15,.92);color:#fff;font:600 18px system-ui;text-align:center;padding:24px';
  o.innerHTML = '<div><div style="font-size:48px">⛔</div><p>Ton compte est suspendu.</p><p style="opacity:.7;font-size:14px">Contacte l’administrateur du casino.</p><a href="/compte" style="color:#fff">Mon compte</a></div>';
  document.body.appendChild(o);
}
let uid = null, first = true;
function apply(row) {
  if (!row) return;
  if (row.suspended) lockOut();
  if (typeof busy !== 'undefined' && busy) return;
  bal = Number(row.balance); LS.s('orb-bal', bal); if (typeof ui === 'function') ui();
}
async function sync() {
  const s = await session(); if (!s) return;
  uid = s.user?.id;
  if (!first && !(typeof busy !== 'undefined' && busy)) await api('profiles?id=eq.' + uid, { method: 'PATCH', body: JSON.stringify({ balance: Math.max(0, Math.floor(bal)) }), headers: { Prefer: 'return=minimal' } });
  if (first) { const p = await api('profiles?select=pseudo&id=eq.' + uid); if (p?.[0]?.pseudo) LS.s('orb-pseudo', p[0].pseudo); }
  const rows = await api('rpc/claim_pending_credit', { method: 'POST', body: '{}' });
  first = false; apply(rows?.[0]);
}
sync(); setInterval(sync, 15000);
document.addEventListener('visibilitychange', () => { if (document.hidden) sync(); });
// Shows the Admin link under "Mon compte" only for the admin account (roles are enforced server-side too).
(async () => {
  const s = await session(); if (!s?.user?.id) return;
  const r = await api('user_roles?select=role&role=eq.admin&user_id=eq.' + s.user.id);
  const a = document.getElementById('nav-admin');
  if (a && Array.isArray(r) && r.length) a.hidden = false;
})();
