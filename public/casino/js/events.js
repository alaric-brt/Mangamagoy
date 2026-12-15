const banner = document.createElement('div');
banner.className = 'casino-event-banner'; banner.hidden = true;
document.querySelector('.head')?.after(banner);
const style = document.createElement('link'); style.rel = 'stylesheet'; style.href = '/casino/css/events.css'; document.head.appendChild(style);
window.refreshCasinoEvent = async () => {
  try {
    const response = await fetch('/api/public/events', { cache: 'no-store' });
    if (!response.ok) throw new Error('Indisponible');
    const data = await response.json();
    window.casinoEvent = { multiplier: data.multiplier === 2 ? 2 : 1, endsAt: data.endsAt, offset: data.now - Date.now() };
  } catch { window.casinoEvent = { multiplier: 1, endsAt: null, offset: 0 }; }
  const state = window.casinoEvent;
  banner.hidden = state.multiplier !== 2;
  banner.textContent = state.multiplier === 2 ? `⚡ Événement global ×2 · Gains et chance · Jusqu’à ${new Date(state.endsAt).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}` : '';
  if (typeof dinfo === 'function') dinfo();
  if (typeof renderCrates === 'function') renderCrates();
  if (typeof renderUg === 'function') renderUg();
};
window.refreshCasinoEvent();
setInterval(window.refreshCasinoEvent, 10000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) window.refreshCasinoEvent(); });