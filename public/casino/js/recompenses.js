import { BONUS_AMOUNT, BONUS_BALANCE_LIMIT, BONUS_COOLDOWN_MS, BONUS_PER_DAY, bonusState, cashbackAmount, formatCountdown, msUntilNextDay } from './rewards-rules.js';
// Écran « Récompenses » : roue du jour, bonus journalier et pertes d'hier au même endroit.
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/casino/css/recompenses.css'; document.head.appendChild(css);
const WSEG = [50,100,50,200,50,100,500,1000];
const dialog = document.createElement('dialog'); dialog.className = 'rw'; dialog.setAttribute('aria-labelledby', 'rw-heading');
dialog.innerHTML = `<div class="rw-title"><h2 id="rw-heading">Récompenses</h2><button class="rw-close" aria-label="Fermer">✕</button></div>
<div class="rw-grid">
  <section class="rw-card rw-wheel" aria-labelledby="rw-wheel-h"><h3 id="rw-wheel-h">🎡 Roue du jour</h3><p>Un tour gratuit par jour : gagne jusqu'à 1 000 crédits.</p>
    <div class="wwrap"><div class="wptr"></div><div class="wheel" id="wheel">${WSEG.map((p,i)=>`<span style="transform:rotate(${i*45+22.5}deg)">${p}</span>`).join('')}</div></div>
    <button class="go" id="wspin">TOURNER</button><p class="rw-note" id="wtime" role="timer"></p><p id="wres"></p></section>
  <section class="rw-card" aria-labelledby="rw-bonus-h"><h3 id="rw-bonus-h">🎁 Bonus journalier</h3><p>+${BONUS_AMOUNT} crédits, ${BONUS_PER_DAY} fois par jour, quand il te reste moins de ${BONUS_BALANCE_LIMIT} pièces.</p>
    <button class="go" id="bonus"></button><p class="rw-note" id="bonus-note"></p></section>
  <section class="rw-card" aria-labelledby="rw-claim-h"><h3 id="rw-claim-h">💸 Pertes d'hier</h3><p>Récupère 15 % de tes pertes nettes d'hier, une fois par jour.</p>
    <button class="go" id="claim"></button><p class="rw-note" id="claim-note"></p></section>
</div>`;
document.body.appendChild(dialog);
const el = id => dialog.querySelector('#' + id);
const trigger = document.getElementById('rewards');
let spinning = false;

const bonusUsed = () => { const x = LS.g('orb-bd', null); return x && x.d === dayKey() ? x.n : 0; };
const bonusNow = () => bonusState({ balance: bal, used: bonusUsed(), cooldownLeft: LS.g('orb-bt', 0) + BONUS_COOLDOWN_MS - Date.now() });
const wheelDone = () => LS.g('orb-wd', '') === dayKey();
const yesterdayLoss = () => Math.max(0, -(LS.g('orb-pl', {})[dayKey(-1)] || 0));
const cashback = () => cashbackAmount(yesterdayLoss());
const claimDone = () => LS.g('orb-cd', '') === dayKey();

function render() {
  const used = bonusUsed(), state = bonusNow(), bonus = el('bonus'), note = el('bonus-note');
  bonus.disabled = state !== 'ready';
  if (state === 'done') { bonus.textContent = `BONUS ${BONUS_PER_DAY}/${BONUS_PER_DAY}`; note.textContent = 'Tous les bonus du jour sont pris. Reviens demain.'; }
  else if (state === 'rich') { bonus.textContent = `BONUS +${BONUS_AMOUNT}`; note.textContent = `Disponible sous ${BONUS_BALANCE_LIMIT} pièces : tu en as ${bal.toLocaleString('fr-FR')}. (${used}/${BONUS_PER_DAY} aujourd'hui)`; }
  else if (state === 'wait') { bonus.textContent = `BONUS +${BONUS_AMOUNT}`; note.textContent = `Prochain bonus dans ${formatCountdown(LS.g('orb-bt', 0) + BONUS_COOLDOWN_MS - Date.now()).slice(3)}. (${used}/${BONUS_PER_DAY} aujourd'hui)`; }
  else { bonus.textContent = `RÉCUPÉRER +${BONUS_AMOUNT}`; note.textContent = `${used}/${BONUS_PER_DAY} pris aujourd'hui.`; }

  const done = wheelDone(), spin = el('wspin');
  spin.disabled = done || spinning; spin.textContent = done ? 'DÉJÀ TOURNÉE AUJOURD\'HUI' : 'TOURNER';
  el('wtime').textContent = done ? `Prochaine roue dans ${formatCountdown(msUntilNextDay(new Date()))}` : 'La roue est prête !';

  const gain = cashback(), taken = claimDone(), claim = el('claim');
  claim.disabled = taken || gain < 1;
  claim.textContent = taken ? 'RÉCUPÉRÉ' : gain < 1 ? 'AUCUNE PERTE HIER' : `RÉCUPÉRER +${gain}`;
  el('claim-note').textContent = taken ? 'Reviens demain.' : gain < 1 ? 'Rien à récupérer aujourd\'hui.' : `Tu as perdu ${yesterdayLoss().toLocaleString('fr-FR')} crédits hier.`;

  if (trigger) {
    const count = (state === 'ready' ? 1 : 0) + (done ? 0 : 1) + (!taken && gain >= 1 ? 1 : 0);
    trigger.classList.toggle('ready', count > 0);
    trigger.textContent = count > 0 ? `🎁 RÉCOMPENSES (${count})` : '🎁 RÉCOMPENSES';
    trigger.title = done ? `Prochaine roue dans ${formatCountdown(msUntilNextDay(new Date()))}` : 'Roue du jour disponible';
  }
}

el('bonus').onclick = () => {
  if (bonusNow() !== 'ready') return;
  const used = bonusUsed();
  bal += BONUS_AMOUNT; LS.s('orb-bal', bal); LS.s('orb-bt', Date.now()); LS.s('orb-bd', { d: dayKey(), n: used + 1 });
  say(`Bonus récupéré : +${BONUS_AMOUNT} crédits (${used + 1}/${BONUS_PER_DAY} aujourd'hui).`, 'win'); render(); ui();
};
el('wspin').onclick = async () => {
  if (wheelDone() || spinning) return;
  const i = Math.floor(Math.random() * WSEG.length), wheel = el('wheel');
  LS.s('orb-wd', dayKey()); spinning = true; el('wres').textContent = ''; render();
  wheel.style.transition = 'none'; wheel.style.transform = 'rotate(0deg)'; void wheel.offsetWidth;
  wheel.style.transition = 'transform 4s cubic-bezier(.15,.8,.2,1)'; wheel.style.transform = `rotate(${360*5+360-(i*45+22.5)}deg)`;
  await sleep(4100); spinning = false;
  bal += WSEG[i]; LS.s('orb-bal', bal); el('wres').textContent = `+${WSEG[i]} crédits !`; say(`Roue du jour : +${WSEG[i]} crédits.`, 'win'); render(); ui();
};
el('claim').onclick = () => {
  const gain = cashback(); if (claimDone() || gain < 1) return;
  bal += gain; LS.s('orb-bal', bal); LS.s('orb-cd', dayKey()); say(`15 % de tes pertes d'hier récupérés : +${gain} crédits.`, 'win'); render(); ui();
};
if (trigger) trigger.onclick = () => { el('wres').textContent = ''; render(); dialog.showModal(); };
dialog.querySelector('.rw-close').onclick = () => { if (!spinning) dialog.close(); };
dialog.addEventListener('cancel', event => { if (spinning) event.preventDefault(); });
dialog.addEventListener('click', event => { if (event.target === dialog && !spinning) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
render(); setInterval(render, 1000);
