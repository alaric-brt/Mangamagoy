import { isWin } from './win-rules.js';
const strip = document.getElementById('tk');
let loading = false, page = 0;
const dialog = document.createElement('dialog');
dialog.className = 'winners-dialog';
dialog.innerHTML = '<header><h2>Tous les gagnants</h2><button type="button" aria-label="Fermer les gagnants">✕</button></header><p>Victoires en crédits virtuels · résultats déclarés par les jeux.</p><div class="winners-list" aria-live="polite"></div><footer><button type="button" id="wins-prev">Précédent</button><span id="wins-page"></span><button type="button" id="wins-next">Suivant</button></footer>';
document.body.append(dialog);
const list = dialog.querySelector('.winners-list');
const prev = dialog.querySelector('#wins-prev'), next = dialog.querySelector('#wins-next');
dialog.querySelector('header button').onclick = () => dialog.close();
const all = document.createElement('button');
all.type = 'button'; all.className = 'wins-all'; all.textContent = 'Tous les gagnants';
strip?.parentElement.append(all);
function entry(w) {
  const el = document.createElement('span'); el.className = 'winner-entry';
  el.append(document.createTextNode(w.pseudo + ' '));
  const profit = document.createElement('strong'); profit.className = 'up';
  profit.textContent = '+' + w.profit.toLocaleString('fr-FR') + ' crédits';
  el.append(profit, document.createTextNode(' sur ' + w.game));
  return el;
}
async function fetchPage(n) {
  const r = await fetch('/api/winners?page=' + n, { cache: 'no-store' });
  if (!r.ok) throw new Error('indisponible');
  return r.json();
}
async function refresh() {
  if (loading || document.hidden) return;
  loading = true;
  try {
    const d = await fetchPage(0);
    strip.replaceChildren();
    if (!d.wins.length) strip.textContent = 'Aucune victoire partagée pour le moment.';
    d.wins.forEach(w => strip.append(entry(w)));
  } catch {
    strip.textContent = 'Fil des gagnants indisponible — nouvelle tentative automatique.';
  } finally { loading = false; }
}
async function history(n) {
  prev.disabled = next.disabled = true;
  list.textContent = 'Chargement des victoires…';
  try {
    const d = await fetchPage(n); page = n;
    list.replaceChildren();
    if (!d.wins.length) list.textContent = 'Aucune victoire partagée pour le moment.';
    d.wins.forEach(w => {
      const row = document.createElement('div'); row.append(entry(w));
      const date = document.createElement('small'); date.textContent = new Date(w.created_at).toLocaleString('fr-FR');
      row.append(date); list.append(row);
    });
    prev.disabled = page === 0; next.disabled = !d.more;
    dialog.querySelector('#wins-page').textContent = 'Page ' + (page + 1);
  } catch { list.textContent = 'Historique indisponible. Ferme puis rouvre pour réessayer.'; }
}
all.onclick = () => { dialog.showModal(); history(0); };
prev.onclick = () => history(Math.max(0, page - 1));
next.onclick = () => history(page + 1);
window.addEventListener('casino-result', async e => {
  const { stake, gain, game } = e.detail;
  if (!isWin(stake, gain)) return;
  const result = { id: crypto.randomUUID(), pseudo: String(LS.g('orb-pseudo', '') || 'Joueur anonyme').slice(0, 20), game, stake, profit: gain - stake };
  try {
    const response = await fetch('/api/winners', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(result), keepalive: true });
    if (!response.ok) throw new Error('indisponible');
    await refresh();
  } catch { strip.textContent = 'Ta victoire n’a pas pu être partagée. Fil temporairement indisponible.'; }
});
refresh();
setInterval(refresh, 10000);
window.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
