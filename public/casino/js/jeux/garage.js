// Prix de revente : la valeur de la voiture, de plus en plus élevée avec la rareté (voir car-rules.js).
import { sellPrice } from '../car-rules.js';
const credits=n=>n.toLocaleString('fr-FR');
function renderGarage(){
  const ids=CARS.map((_,i)=>i).filter(i=>inv[i]>0).sort((a,b)=>CARS[b].p-CARS[a].p);
  const total=ids.reduce((s,i)=>s+sellPrice(i)*inv[i],0);
  $("garinfo").textContent=ids.length?ids.reduce((s,i)=>s+inv[i],0)+" voitures au garage · valeur de revente totale : "+credits(total)+" crédits":"";
  $("garage").innerHTML=ids.map(i=>`<div class="mc t${T[i]}">${art(i,true)}<b class="cnt">×${inv[i]}</b><button class="gar-sell" data-s="${i}">VENDRE · ${credits(sellPrice(i))}</button></div>`).join("")||'<div class="small">Ton garage est vide : ouvre des caisses dans Tirages.</div>';
}
$("garage").onclick=e=>{const b=e.target.closest("[data-s]");if(!b||busy)return;const i=+b.dataset.s;if(!(inv[i]>0))return;
  inv[i]--;if(!inv[i])delete inv[i];const p=sellPrice(i);bal+=p;LS.s("orb-inv",inv);LS.s("orb-bal",bal);
  say(CARS[i].n+" vendue : +"+credits(p)+" crédits.","win");renderGarage();ui()};
renderGarage();
