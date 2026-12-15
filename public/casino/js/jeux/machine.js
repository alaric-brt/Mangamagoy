import { SLOT_PAYS, PAIR_PAYS, linePays, COLUMNS, ROWS, SPECIALS, WILD, FREE, MULT, CHEST, FREE_SPINS, CHEST_PAYS, MULT_MAX_CELLS, WILD_LINE_SYMBOL, isSpecial, drawSymbol, evaluateSlots, slotScore } from './slots-rules.js';
const grid = document.querySelector('.reels');
const svg = document.getElementById('win-lines');
const FREE_KEY = 'orb-free';
let activeWins = [];
// Tours gratuits en cours : nombre restant, mise d'origine et gains cumulés (gardés si la page est rechargée).
let freeState = (() => {
  const saved = LS.g(FREE_KEY, null);
  const n = Math.floor(Number(saved?.n)), stake = Math.floor(Number(saved?.stake));
  return n > 0 && n <= 500 && stake >= 1 ? { n, stake, won: Math.max(0, Math.floor(Number(saved.won)) || 0) } : { n: 0, stake: 0, won: 0 };
})();
const saveFree = () => { LS.s(FREE_KEY, freeState.n > 0 ? freeState : null); slotFree = freeState.n; };
const mult = value => value.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
const fr = value => Math.round(value).toLocaleString('fr-FR');
const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
const setReel = (i, id, spinning = false, winning = false) => {
  const element = $('r' + i);
  if (isSpecial(id)) {
    const special = SPECIALS[id];
    element.className = `reel special sp-${special.key}` + (spinning ? ' spin' : '') + (winning ? ' win hit' : '');
    element.innerHTML = `<div class="art spc" title="${special.name}"><b>${special.icon}</b><i>${special.name}</i></div>`;
    return;
  }
  element.className = 'reel t' + T[id] + (spinning ? ' spin' : '') + (winning ? ' win' : '');
  element.innerHTML = art(id, true);
};
function drawLines() {
  if (!grid || !svg) return;
  const bounds = grid.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
  svg.replaceChildren();
  activeWins.forEach(win => {
    const points = win.cells.map(index => {
      const cell = $('r' + index).getBoundingClientRect();
      return `${cell.left - bounds.left + cell.width / 2},${cell.top - bounds.top + cell.height / 2}`;
    }).join(' ');
    ['payline-shadow', 'payline'].forEach(name => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      line.setAttribute('points', points); line.setAttribute('pathLength', '1');
      line.setAttribute('class', `${name} line-${win.line}`);
      svg.appendChild(line);
    });
  });
}
// Grand bandeau posé sur les rouleaux : on voit tout de suite si l'on gagne, et combien.
let bannerTimer = 0;
function hideBanner() { clearTimeout(bannerTimer); document.querySelector('.slot-win')?.remove(); }
function showBanner(kind, title, amount, note) {
  hideBanner();
  const banner = document.createElement('div');
  banner.className = 'slot-win'; banner.dataset.kind = kind; banner.setAttribute('role', 'status');
  const heading = document.createElement('b'); heading.className = 'sw-title'; heading.textContent = title;
  banner.append(heading);
  if (amount > 0) {
    const line = document.createElement('div'); line.className = 'sw-amount';
    const figure = document.createElement('span'); figure.textContent = '0';
    line.append('+', figure, ' crédits'); banner.append(line);
    const start = performance.now(), duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 900;
    const tick = now => {
      const k = Math.min(1, (now - start) / duration);
      figure.textContent = fr(amount * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && banner.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if (note) { const small = document.createElement('small'); small.textContent = note; banner.append(small); }
  banner.onclick = hideBanner;
  document.querySelector('.reel-board')?.append(banner);
  bannerTimer = setTimeout(() => { banner.classList.add('out'); setTimeout(() => banner.remove(), 400); }, 3200);
}
function showFree() {
  const banner = $('freeb'), button = $('spin');
  banner.hidden = freeState.n < 1;
  if (freeState.n > 0) {
    banner.textContent = `🎁 ${plural(freeState.n, 'tour')} ${freeState.n > 1 ? 'gratuits' : 'gratuit'} · mise offerte : ${freeState.stake} crédits · déjà gagné : ${freeState.won}`;
    button.textContent = `TOUR GRATUIT (${freeState.n})`;
  } else button.textContent = 'LANCER';
  button.classList.toggle('is-free', freeState.n > 0);
}
if (grid) new ResizeObserver(drawLines).observe(grid);
for (let i = 0; i < COLUMNS * ROWS; i++) setReel(i, i % CARS.length);
const chip = (id, text) => `<li class="sp-${SPECIALS[id].key}"><b>${SPECIALS[id].icon}</b><span><strong>${SPECIALS[id].name}</strong>${text}</span></li>`;
const tiersOf = (table, unit) => Object.entries(table).map(([count, value]) => `${count}${count === '5' ? '+' : ''} → ${unit(value)}`).join(' · ');
$('pay').innerHTML = '<strong>CASES SPÉCIALES</strong><ul class="sp-legend">'
  + chip(WILD, `Remplace n’importe quelle voiture sur une ligne. Une ligne de jokers paie comme la ${CARS[WILD_LINE_SYMBOL].n}.`)
  + chip(FREE, `N’importe où sur la grille : ${tiersOf(FREE_SPINS, v => v + ' tours gratuits')}. Rejouable pendant les tours gratuits.`)
  + chip(MULT, `Double tous les gains de lignes du tour, cumulable jusqu’à ${MULT_MAX_CELLS} cases (×${2 ** MULT_MAX_CELLS}).`)
  + chip(CHEST, `N’importe où sur la grille : ${tiersOf(CHEST_PAYS, v => '×' + v + ' la mise')}.`)
  + '</ul><strong>GAINS PAR RARETÉ · en multiple de ta mise</strong>'
  + '<table class="paytable"><thead><tr><th>Voitures</th><th>3 alignées</th><th>4 alignées</th><th>5 alignées</th></tr></thead><tbody>'
  + TN.slice(0, 5).map((name, tier) => `<tr class="t${tier}"><th><b>${name}</b><small>${CARS.filter((_, id) => T[id] === tier).map(car => car.n).join(' · ')}</small></th>${[3, 4, 5].map(count => `<td>×${mult(linePays(tier, count))}</td>`).join('')}</tr>`).join('')
  + '</tbody></table>5 rouleaux · 3 rangées · 5 lignes : les voitures identiques se suivent depuis la gauche.<br>Plus la voiture est rare, plus la ligne rapporte. '
  + `Paire parmi les 3 premières cases du milieu, sans autre ligne : mise remboursée (×${mult(PAIR_PAYS)}).`;
saveFree(); showFree(); ui();
if (freeState.n > 0) say(`Il te reste ${plural(freeState.n, 'tour')} ${freeState.n > 1 ? 'gratuits' : 'gratuit'} à jouer.`, 'win');
$('spin').onclick = async () => {
  const free = freeState.n > 0;
  const stake = free ? freeState.stake : getBet();
  if (busy || (!free && (stake < 1 || stake > bal))) return;
  busy = true; activeWins = []; drawLines(); hideBanner();
  if (free) { freeState.n--; saveFree(); } else bal -= stake;
  $('win-details').replaceChildren();
  ui(); say(free ? 'Tour gratuit : les rouleaux tournent…' : 'Les rouleaux tournent…');
  $('lcd').textContent = '···'; $('lcd').className = 'win-lcd';
  const cabinet = document.querySelector('.cab');
  cabinet?.classList.remove('jack'); cabinet?.classList.add('on');
  await eventReady();
  const results = Array.from({length:eventMultiplier()},()=>Array.from({length:COLUMNS*ROWS},()=>drawSymbol(BAG)));
  const result = results.reduce((best, candidate) => slotScore(evaluateSlots(candidate,stake,T,SLOT_PAYS),stake) > slotScore(evaluateSlots(best,stake,T,SLOT_PAYS),stake) ? candidate : best);
  try {
    await Promise.all(Array.from({length: COLUMNS}, async (_, column) => {
      const cells = Array.from({length: ROWS}, (_, row) => column + row * COLUMNS);
      const timer = setInterval(() => cells.forEach(i => setReel(i, drawSymbol(BAG), true)), 75);
      await sleep(750 + column * 280);
      clearInterval(timer); cells.forEach(i => { setReel(i, result[i]); $('r' + i).classList.add('land'); });
    }));
    const outcome = evaluateSlots(result, stake, T, SLOT_PAYS);
    const awarded = eventGain(outcome.gain);
    activeWins = outcome.wins;
    activeWins.forEach(win => win.cells.forEach(i => setReel(i, result[i], false, true)));
    [...outcome.freeCells, ...outcome.multCells, ...(outcome.chest ? outcome.chest.cells : [])].forEach(i => setReel(i, result[i], false, true));
    // Les cases qui ne rapportent rien s'assombrissent pour faire ressortir les gagnantes.
    const lit = new Set([...activeWins.flatMap(win => win.cells), ...outcome.freeCells, ...outcome.multCells, ...(outcome.chest ? outcome.chest.cells : [])]);
    if (lit.size) for (let i = 0; i < COLUMNS * ROWS; i++) if (!lit.has(i)) $('r' + i).classList.add('dim');
    drawLines();
    const details = $('win-details');
    const addEntry = (className, text, amount) => {
      const entry = document.createElement('div');
      entry.className = 'win-entry ' + className;
      const label = document.createElement('span'); label.textContent = text;
      const value = document.createElement('strong'); value.textContent = amount;
      entry.append(label, value); details.appendChild(entry);
    };
    activeWins.forEach(win => addEntry(`line-${win.line}`, `Ligne ${win.line} · ${win.count} × ${CARS[win.symbol].n}${win.consolation ? ' · Paire' : ''}${outcome.multiplier > 1 ? ` · ×${outcome.multiplier}` : ''}`, `+${eventGain(win.gain)} crédits`));
    if (outcome.chest) addEntry('sp-chest', `💰 ${outcome.chest.count} coffres · ×${outcome.chest.pays} la mise`, `+${eventGain(outcome.chest.gain)} crédits`);
    if (outcome.freeSpins) {
      freeState = { n: freeState.n + outcome.freeSpins, stake, won: freeState.won };
      addEntry('sp-free', `🎁 ${outcome.freeCells.length} cases tour gratuit`, `+${outcome.freeSpins} tours gratuits`);
    }
    if (free) freeState.won += awarded;
    const seriesOver = free && freeState.n < 1;
    const seriesWon = freeState.won;
    if (seriesOver) freeState = { n: 0, stake: 0, won: 0 };
    saveFree();
    const paid = free ? 0 : stake;
    const summary = document.createElement('p');
    summary.className = 'win-summary';
    summary.textContent = `Mise : ${free ? 'offerte' : stake} · Gains versés : ${awarded} · Bilan : ${awarded - paid > 0 ? '+' : ''}${awarded - paid} crédits`;
    details.appendChild(summary);
    cabinet?.classList.remove('on'); cabinet?.classList.toggle('jack', outcome.gain > stake || outcome.freeSpins > 0);
    const won = awarded > paid, refunded = awarded > 0 && awarded === paid;
    $('lcd').textContent = won ? `GAGNÉ +${fr(awarded)}` : outcome.freeSpins ? `+${outcome.freeSpins} TOURS GRATUITS` : refunded ? 'MISE REMBOURSÉE' : awarded > 0 ? `RÉCUPÉRÉ ${fr(awarded)}` : free ? 'TOUR GRATUIT' : 'PERDU';
    $('lcd').className = 'win-lcd' + (won || outcome.freeSpins ? ' hot' : awarded > 0 ? '' : ' cold');
    const bonus = outcome.freeSpins ? `🎁 +${outcome.freeSpins} tours gratuits` : '';
    if (won) showBanner(awarded >= stake * 10 ? 'jackpot' : 'win', awarded >= stake * 10 ? 'GROS GAIN !' : 'GAGNÉ !', awarded, [`×${mult(awarded / stake)} ta mise`, bonus].filter(Boolean).join(' · '));
    else if (outcome.freeSpins) showBanner('free', 'TOURS GRATUITS !', 0, bonus);
    else if (refunded) showBanner('even', 'MISE REMBOURSÉE', 0, `Une paire : tu récupères tes ${fr(awarded)} crédits`);
    const notes = [];
    if (activeWins.length) notes.push(`${plural(activeWins.length, 'ligne')} payante${activeWins.length > 1 ? 's' : ''}${outcome.multiplier > 1 ? ` ×${outcome.multiplier}` : ''}`);
    if (outcome.chest) notes.push(`${outcome.chest.count} coffres`);
    if (outcome.gain > 0) notes.push(`${outcome.gain} crédits versés`);
    if (outcome.freeSpins) notes.push(`🎁 ${outcome.freeSpins} tours gratuits gagnés`);
    if (free && !notes.length) notes.push('Tour gratuit sans gain');
    if (seriesOver) notes.push(`Tours gratuits terminés : ${seriesWon} crédits gagnés au total`);
    else if (free) notes.push(`encore ${plural(freeState.n, 'tour')} ${freeState.n > 1 ? 'gratuits' : 'gratuit'}`);
    end(paid, outcome.gain, 'Machine', notes.length ? notes.join(' · ') + '.' : null);
    if (free && awarded > 0) {
      // Un tour gratuit ne coûte rien : le gain entier est un bénéfice, comparé à la mise offerte.
      window.dispatchEvent(new CustomEvent('casino-result', { detail: { stake, gain: awarded + stake, game: 'Machine · tour gratuit' } }));
      import('../big-win.js').then(m => m.maybeCelebrate(stake, awarded, 'Machine · tour gratuit')).catch(() => {});
    }
    if (free || outcome.freeSpins) $('msg').className = 'msg win';
  } finally { busy = false; cabinet?.classList.remove('on'); showFree(); ui(); }
};
