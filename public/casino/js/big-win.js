import { bigWinTier } from './big-win-rules.js';
const fr = n => Math.round(n).toLocaleString('fr-FR');
const LEVEL = { big: 0, huge: 1, legend: 2 };
const COLORS = ['#ffcc33', '#fff6c8', '#ff5fd2', '#3dfcff', '#7dff8a', '#ffffff'];
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Pièces et confettis dessinés sur un canevas : explosion depuis le centre, puis pluie continue.
function particles(canvas, level) {
  const ctx = canvas.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0, raining = true, last = performance.now();
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; };
  size(); window.addEventListener('resize', size);
  const parts = [], rnd = (a, b) => a + Math.random() * (b - a);
  const make = (x, y, vx, vy) => ({ x, y, vx, vy, s: rnd(7, 16), rot: rnd(0, 6.3), vr: rnd(-.25, .25), flip: rnd(0, 6.3), vf: rnd(.1, .3), coin: Math.random() < .55, c: COLORS[(Math.random() * COLORS.length) | 0] });
  const burst = (n, x = W / 2, y = H / 2, power = 1) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(5, 20 + level * 5) * power; parts.push(make(x, y, Math.cos(a) * v, Math.sin(a) * v - 5)); } };
  const frame = now => {
    if (!canvas.isConnected) { window.removeEventListener('resize', size); return; }
    const k = Math.min(2.5, (now - last) / 16.7); last = now;
    if (raining && parts.length < 420) for (let i = 0; i < 2 + level; i++) parts.push(make(rnd(0, W), -20, rnd(-1, 1), rnd(2, 6)));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += .32 * k; p.vx *= .99; p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k; p.flip += p.vf * k;
      if (p.y > H + 40) { parts.splice(i, 1); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(Math.cos(p.flip) || .05, 1);
      if (p.coin) {
        ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.283); ctx.fillStyle = '#ffcc33'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#a87412'; ctx.stroke();
        ctx.beginPath(); ctx.arc(-p.s * .25, -p.s * .25, p.s * .35, 0, 6.283); ctx.fillStyle = '#fff6c8'; ctx.fill();
        if (p.s > 9) { ctx.fillStyle = '#6b4505'; ctx.font = '800 ' + p.s * .72 + 'px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BSP', 0, 0); }
      } else { ctx.fillStyle = p.c; ctx.fillRect(-p.s * .5, -p.s * .8, p.s, p.s * 1.6); }
      ctx.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return { burst, stop: () => { raining = false; } };
}

export function maybeCelebrate(stake, gain, name) {
  const tier = bigWinTier(stake, gain);
  if (!tier) return;
  document.querySelector('.bigwin')?.remove();
  const level = LEVEL[tier.key], mult = gain / stake, quiet = calm();
  const el = document.createElement('div');
  el.className = 'bigwin'; el.dataset.tier = tier.key; el.setAttribute('role', 'alert');
  const letters = [...tier.label].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  el.innerHTML = `<div class="bw-flash"></div><div class="bw-rays"></div><div class="bw-rings"><i></i><i></i><i></i></div><canvas class="bw-fx" aria-hidden="true"></canvas><div class="bw-box"><div class="bw-stars" aria-hidden="true">★ ★ ★</div><div class="bw-tier" aria-label="${tier.label}">${letters}</div><div class="bw-mult">×${mult.toLocaleString('fr-FR', { maximumFractionDigits: 2 })}</div><div class="bw-amt">+<b>0</b> crédits</div><div class="bw-game"></div><button class="bw-close" type="button">CONTINUER</button></div>`;
  el.querySelector('.bw-game').textContent = `sur ${name} · mise ${fr(stake)}`;
  document.body.appendChild(el);
  const app = document.querySelector('.app');
  if (!quiet) { app?.classList.add('bw-shake'); setTimeout(() => app?.classList.remove('bw-shake'), 700); }
  const fx = quiet ? null : particles(el.querySelector('.bw-fx'), level);
  fx?.burst(110 + level * 70);
  const amount = el.querySelector('.bw-amt'), b = amount.querySelector('b'), t0 = performance.now(), dur = quiet ? 1 : 2200 + level * 700, target = gain - stake;
  const tick = t => {
    const k = Math.min(1, (t - t0) / dur);
    b.textContent = fr(target * (1 - Math.pow(1 - k, 3)));
    if (!el.isConnected) return;
    if (k < 1) requestAnimationFrame(tick);
    else { amount.classList.add('done'); fx?.burst(80 + level * 60, undefined, undefined, 1.2); }
  };
  requestAnimationFrame(tick);
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    fx?.stop(); el.classList.add('out'); document.removeEventListener('keydown', onKey);
    const balance = document.querySelector('.bal');
    balance?.classList.add('bw-pulse'); setTimeout(() => balance?.classList.remove('bw-pulse'), 1600);
    setTimeout(() => el.remove(), 450);
  };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  el.addEventListener('click', e => { if (e.target === el) close(); });
  const button = el.querySelector('.bw-close');
  button.onclick = close; button.focus();
  setTimeout(close, 8000 + level * 2000);
}
