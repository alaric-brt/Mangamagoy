// Ajoute Ma ville au menu partagé et remplace les émojis par des icônes dessinées.
(()=>{
const nav=document.querySelector("#nav");
if(nav&&!nav.querySelector('[data-g="city"]')){
  const link=document.createElement("a");link.className="nav";link.dataset.g="city";link.href="ville.html";
  link.innerHTML='🏙️ Ma ville<span class="tag">NOUVEAU</span>';
  const upgrade=nav.querySelector('[data-g="ug"]'),account=nav.querySelector('[data-g="acc"]');
  if(upgrade)upgrade.after(link);else if(account)account.before(link);else nav.appendChild(link);
}
const P={
lobby:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
slots:'<rect x="3" y="5" width="15" height="15" rx="2"/><path d="M7 9v7M10.5 9v7M14 9v7"/><path d="M18 9h2a1 1 0 0 1 1 1v3"/><circle cx="21" cy="5" r="1.5"/>',
bj:'<rect x="3" y="4" width="11" height="16" rx="2" transform="rotate(-8 8 12)"/><rect x="10" y="4" width="11" height="16" rx="2"/><path d="M15.5 9.5l-2 2.5 2 2.5 2-2.5z"/>',
rou:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6M5.6 5.6l4.3 4.3M14.1 14.1l4.3 4.3M18.4 5.6l-4.3 4.3M9.9 14.1l-4.3 4.3"/>',
hilo:'<path d="M7 14l5-6 5 6"/><path d="M7 20l5-6 5 6" opacity=".5"/><path d="M4 4h16"/>',
rk:'<path d="M12 2c3 2 5 6 5 10l-2 4H9l-2-4c0-4 2-8 5-10z"/><circle cx="12" cy="10" r="2"/><path d="M9 16l-3 3 1-5M15 16l3 3-1-5M10 19l2 3 2-3"/>',
plinko:'<circle cx="12" cy="4" r="1.6"/><circle cx="8" cy="9" r="1.2"/><circle cx="16" cy="9" r="1.2"/><circle cx="4" cy="14" r="1.2"/><circle cx="12" cy="14" r="1.2"/><circle cx="20" cy="14" r="1.2"/><path d="M3 20h18M7 20v-2M12 20v-2M17 20v-2"/>',
mines:'<circle cx="11" cy="13" r="7"/><path d="M15 7l2-2M17 3v2h2"/><path d="M8.5 11a3 3 0 0 1 2.5-1.5"/>',
tower:'<path d="M9 21V9h6v12"/><path d="M7 9V4h2v2h2V4h2v2h2V4h2v5z"/><path d="M5 21h14M12 13v2"/>',
dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="16" cy="16" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="16" cy="8" r="1.3" fill="currentColor"/><circle cx="8" cy="16" r="1.3" fill="currentColor"/>',
flip:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="M12 8.5v7M10 10h3a1.5 1.5 0 0 1 0 3h-2"/>',
scratch:'<path d="M3 7a2 2 0 0 0 0 4v6h18v-6a2 2 0 0 0 0-4V5H3z"/><path d="M9 5v14" stroke-dasharray="2 2"/><path d="M13 11l2 2 3-4"/>',
pk:'<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/><path d="M7.5 5.2 16.5 9.8"/>',
gar:'<path d="M5 16l1.5-5A2 2 0 0 1 8.4 9.5h7.2a2 2 0 0 1 1.9 1.5L19 16"/><rect x="3" y="15" width="18" height="4" rx="1.5"/><circle cx="7" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
ug:'<path d="M12 20V6M6 12l6-6 6 6"/><path d="M5 3h14"/>',
city:'<path d="M3 21V10h6v11M9 21V4h7v17M16 21V12h5v9M2 21h20"/><path d="M12 8h1M12 12h1M12 16h1M5 13h1M5 17h1M18 15h1"/>',
lb:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8 21h8M9 17h6v4H9z"/>',
acc:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
adm:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
rw:'<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13"/><path d="M12 8c-2-4-6-4-6-1.5S9 8 12 8c3 0 6 1 6-1.5S14 4 12 8z"/>',
ap:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>',
ev:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'};
const svg=d=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const EMO=/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u20E3\u200D\s]+/u;
document.querySelectorAll("#nav .nav").forEach(a=>{
  const t=a.firstChild;if(!t||t.nodeType!==3)return;
  const d=P[a.dataset.g];if(!d)return;
  t.textContent=t.textContent.replace(EMO,"");a.insertAdjacentHTML("afterbegin",svg(d));
});
// Animation d'entrée tirée au hasard à chaque page, jamais deux fois la même de suite.
{const A=["slide","zoom","flip","blur","left","drop","spin"];let last=null;try{last=sessionStorage.getItem("orb-anim")}catch(e){}const pool=A.filter(a=>a!==last),a=pool[Math.floor(Math.random()*pool.length)];document.documentElement.dataset.anim=a;try{sessionStorage.setItem("orb-anim",a)}catch(e){}}
window.navIcon=k=>svg(P[k]||P.pk);
})();
