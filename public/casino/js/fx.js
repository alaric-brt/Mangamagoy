// Effets communs à tous les jeux : chaque résultat annoncé par end() (événement « casino-result »)
// déclenche ici une réaction visible : pluie de pièces et gain qui s'envole, ou secousse en cas de perte.
import { isBigWin } from './big-win-rules.js';
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/casino/css/fx.css'; document.head.appendChild(css);
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fr = n => Math.round(n).toLocaleString('fr-FR');
const restart = (element, name, ms) => {
  if (!element) return;
  element.classList.remove(name); void element.offsetWidth; element.classList.add(name);
  setTimeout(() => element.classList.remove(name), ms);
};

// Pièces qui jaillissent du bas de la zone de jeu puis retombent.
function coins(host, count) {
  const box = host.getBoundingClientRect();
  if (box.width < 40 || box.height < 40) return;
  const canvas = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.className = 'fx-coins';
  Object.assign(canvas.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' });
  canvas.width = box.width * dpr; canvas.height = box.height * dpr;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a), W = box.width, H = box.height;
  const parts = Array.from({ length: count }, () => ({ x: W / 2 + rnd(-W * .18, W * .18), y: H * .78, vx: rnd(-7, 7), vy: rnd(-19, -9), s: rnd(6, 12), flip: rnd(0, 6.3), vf: rnd(.15, .4), spark: Math.random() < .3 }));
  let last = performance.now();
  const start = last;
  const frame = now => {
    const k = Math.min(2.5, (now - last) / 16.7), age = now - start; last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = Math.max(0, Math.min(1, (1900 - age) / 400));
    for (const p of parts) {
      p.vy += .55 * k; p.x += p.vx * k; p.y += p.vy * k; p.flip += p.vf * k;
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.spark) { ctx.rotate(p.flip); ctx.fillStyle = '#fff6c8'; ctx.fillRect(-p.s * .15, -p.s * .7, p.s * .3, p.s * 1.4); ctx.fillRect(-p.s * .7, -p.s * .15, p.s * 1.4, p.s * .3); }
      else {
        ctx.scale(Math.cos(p.flip) || .06, 1);
        ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.283); ctx.fillStyle = '#ffcc33'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#a87412'; ctx.stroke();
        ctx.beginPath(); ctx.arc(-p.s * .25, -p.s * .25, p.s * .35, 0, 6.283); ctx.fillStyle = '#fff6c8'; ctx.fill();
      }
      ctx.restore();
    }
    if (age < 1900 && canvas.isConnected) requestAnimationFrame(frame); else canvas.remove();
  };
  requestAnimationFrame(frame);
}

// Montant gagné qui grossit au centre de la zone de jeu puis s'envole.
function toast(host, profit, stake) {
  host.querySelector('.fx-toast')?.remove();
  const element = document.createElement('div');
  element.className = 'fx-toast'; element.setAttribute('aria-hidden', 'true');
  const figure = document.createElement('b'); figure.textContent = '+0';
  const note = document.createElement('small'); note.textContent = `crédits gagnés · ×${((profit + stake) / stake).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}`;
  element.append(figure, note); host.appendChild(element);
  const start = performance.now(), duration = calm() ? 1 : 650;
  const tick = now => {
    const k = Math.min(1, (now - start) / duration);
    figure.textContent = '+' + fr(profit * (1 - Math.pow(1 - k, 3)));
    if (k < 1 && element.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  setTimeout(() => element.remove(), 2300);
}

// Petit « +N » qui monte à côté du solde.
function balanceChip(amount) {
  const balance = document.querySelector('.bal');
  if (!balance) return;
  restart(balance, 'fx-gain', 900);
  const chip = document.createElement('em');
  chip.className = 'fx-chip'; chip.textContent = '+' + fr(amount);
  balance.appendChild(chip); setTimeout(() => chip.remove(), 1500);
}

window.addEventListener('casino-result', event => {
  const { stake, gain, game } = event.detail || {};
  if (!(stake > 0)) return;
  const stage = document.querySelector('.stage');
  if (!stage) return;
  if (gain > stake) {
    restart(stage, 'fx-win', 1400);
    balanceChip(gain - stake);
    // Les très gros gains ont déjà leur célébration plein écran ; la machine à sous a son propre bandeau.
    if (isBigWin(stake, gain)) return;
    if (document.body.dataset.g !== 'slots') toast(stage, gain - stake, stake);
    if (!calm()) coins(stage, Math.min(70, 18 + Math.round(8 * Math.log2(gain / stake + 1) * 3)));
  } else if (gain < stake && !/^Caisse/.test(game || '')) restart(stage, 'fx-lose', 700);
});

// Onde lumineuse sous le doigt sur les gros boutons d'action.
document.addEventListener('pointerdown', event => {
  const button = event.target.closest?.('.go, .alt');
  if (!button || button.disabled || calm()) return;
  const box = button.getBoundingClientRect(), wave = document.createElement('i');
  wave.className = 'fx-wave';
  wave.style.left = event.clientX - box.left + 'px'; wave.style.top = event.clientY - box.top + 'px';
  button.appendChild(wave); setTimeout(() => wave.remove(), 600);
});
