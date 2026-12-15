import { isPhoto } from './avatar-photo.js';
import { CORNERS, cornerLevel, isUnlocked, levelFromRounds, nextCornerLevel, unlockedCount } from './avatar-rules.js';
const colors = [['nebuleuse','Néon'],['ocean','Océan'],['emeraude','Émeraude'],['or','Or'],['rubis','Rubis'],['violet','Violet'],['corail','Corail'],['glace','Glace'],['lime','Citron'],['rose','Rose']];
const root = document.documentElement;
function read(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch { return fallback; } }
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
try { localStorage.removeItem('orb-scene'); } catch {}
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/casino/css/apparence.css'; document.head.appendChild(css);
const fonts = document.createElement('link'); fonts.rel = 'stylesheet'; fonts.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Unbounded:wght@600;800&display=swap'; document.head.appendChild(fonts);

const level = () => levelFromRounds(typeof rounds === 'number' ? rounds : read('orb-n', 0));
const initial = () => { const name = String(read('orb-pseudo', '') || '').trim(); return name ? [...name][0].toUpperCase() : '?'; };
const photo = () => { const value = read('orb-avatar', ''); return isPhoto(value) ? value : ''; };
function paint(element, letter, image) { element.classList.toggle('photo', Boolean(image)); element.style.backgroundImage = image ? `url(${JSON.stringify(image)})` : ''; element.textContent = image ? '' : letter; }
let shown = null;
const corner = () => { const id = read('orb-corner', 'carre'); return isUnlocked(id, level()) ? id : 'carre'; };

const dialog = document.createElement('dialog'); dialog.className = 'look-dialog'; dialog.setAttribute('aria-labelledby','look-heading');
dialog.innerHTML = '<div class="look-title"><h2 id="look-heading">Couleur et avatar</h2><button class="look-close" aria-label="Fermer">✕</button></div>'
  + '<label class="look-label" for="accent-color">Couleur des lumières</label><select id="accent-color"></select>'
  + '<h3 class="look-label" id="corner-heading">Coins de l\'avatar</h3><div class="corner-options" role="group" aria-labelledby="corner-heading"></div><p class="corner-next" id="corner-next"></p><p class="corner-next" id="corner-hint"></p>';
document.body.appendChild(dialog);

const select = dialog.querySelector('select');
colors.forEach(([id,name]) => { const option = document.createElement('option'); option.value = id; option.textContent = name; select.appendChild(option); });
select.value = root.dataset.theme || 'nebuleuse';
select.onchange = () => {
  root.dataset.theme = select.value; save('orb-theme', select.value);
  if (typeof game !== 'undefined' && game === 'plinko' && typeof plDraw === 'function') plDraw();
  if (typeof game !== 'undefined' && game === 'rk' && typeof rkDraw === 'function' && !rk.on) rkDraw(1,0,'idle');
};

const avatar = document.createElement('button'); avatar.id = 'avatar'; avatar.className = 'avatar'; avatar.type = 'button';
const trigger = document.getElementById('theme');
if (trigger) { trigger.textContent = '🎨 Couleur'; trigger.before(avatar); trigger.onclick = open; }
avatar.onclick = open;

const options = dialog.querySelector('.corner-options');
CORNERS.forEach((item, index) => {
  const button = document.createElement('button'); button.type = 'button'; button.className = 'corner-choice'; button.dataset.corner = item.id;
  button.innerHTML = `<span class="avatar" data-corner="${item.id}" aria-hidden="true"></span><b>${item.name}</b><small></small>`;
  button.onclick = () => { if (!isUnlocked(item.id, level())) return; save('orb-corner', item.id); update(); };
  button.dataset.level = String(cornerLevel(index));
  options.appendChild(button);
});

function update() {
  const current = corner(), now = level(), letter = initial(), image = photo();
  shown = letter + image;
  avatar.dataset.corner = current; paint(avatar, letter, image);
  avatar.setAttribute('aria-label', `Avatar, coins ${CORNERS.find(c => c.id === current).name} : changer`);
  options.querySelectorAll('.corner-choice').forEach(button => {
    const open = isUnlocked(button.dataset.corner, now);
    button.disabled = !open; button.setAttribute('aria-pressed', String(button.dataset.corner === current));
    paint(button.querySelector('.avatar'), letter, image);
    button.querySelector('small').textContent = open ? 'Débloqué' : `🔒 Niveau ${button.dataset.level}`;
  });
  const next = nextCornerLevel(now);
  dialog.querySelector('#corner-hint').textContent = image ? '' : 'Ajoute ta photo depuis « Mon compte ».';
  dialog.querySelector('#corner-next').textContent = next ? `Tu es niveau ${now}. Prochain style au niveau ${next} — un nouveau style tous les 10 niveaux.` : 'Tu as débloqué tous les styles de coins.';
}
function open() { update(); dialog.showModal(); }
dialog.querySelector('.look-close').onclick = () => dialog.close();
dialog.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close(); } });

// Annonce un nouveau style dès que le niveau requis est atteint.
let seen = Math.max(read('orb-corner-seen', 0), 1);
function watch() {
  const count = unlockedCount(level());
  if (count > seen) {
    const gained = CORNERS[count - 1];
    if (typeof say === 'function' && !(typeof busy !== 'undefined' && busy)) say(`Niveau ${cornerLevel(count - 1)} atteint : coins « ${gained.name} » débloqués pour ton avatar !`, 'win');
    update();
  }
  if (count !== seen) { seen = count; save('orb-corner-seen', count); }
  if (shown !== initial() + photo()) update();
}
update(); watch(); setInterval(watch, 1500);
