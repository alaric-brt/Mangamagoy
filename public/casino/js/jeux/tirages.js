// 6 caisses de 5 voitures chacune : plus la caisse est chère, plus ses voitures sont rares.
// Caisse k contient les voitures k à k+4 (+ l'exotique dans chaque caisse, sous 0,01 %) ; chances : voir car-rules.js.
import { carValue, crateOdds, EXOTIC_ID } from '../car-rules.js';
const pct=x=>{const v=x*100;return (v>=1?v.toFixed(1):v>=0.1?v.toFixed(2):v.toFixed(3)).replace('.',',')};
const CRATES=[{n:"Bronze",p:25,e:"📦"},{n:"Argent",p:50,e:"🥈"},{n:"Or",p:100,e:"🥇"},{n:"Platine",p:200,e:"💠"},{n:"Diamant",p:300,e:"💎"},{n:"La dernière mise",p:400,e:"🪐"}]
  .map((c,k)=>({...c,cars:[k,k+1,k+2,k+3,k+4,EXOTIC_ID]}));
let crate=Math.min(LS.g("orb-crate",0),CRATES.length-1);
const crateCost=n=>CRATES[crate].p*n;window.crateCost=crateCost;
const odds=()=>crateOdds(CRATES[crate].cars.map(id=>T[id]),eventMultiplier());
function drawCar(){const weights=odds();let r=Math.random();const c=CRATES[crate].cars;for(let j=0;j<c.length;j++){r-=weights[j];if(r<0)return c[j]}return c[0]}
function renderCrates(){
  $("crates").innerHTML=CRATES.map((c,k)=>`<button class="crate t${Math.min(4,Math.floor(k*4/5))} ${k===crate?"sel":""}" data-c="${k}"><span class="ce">${window.navIcon?navIcon("pk"):c.e}</span><b>${c.n.toUpperCase()}</b><i>${c.p} crédits</i></button>`).join("");
  const c=CRATES[crate];
  $("p1").textContent="OUVRIR "+c.n.toUpperCase()+" · "+c.p;$("p5").textContent="OUVRIR ×5 · "+c.p*5;
  $("odds").textContent="";
  $("pool").innerHTML='<div class="lbl">CARTES À GAGNER · CAISSE '+c.n.toUpperCase()+'</div><div class="poolg">'+c.cars.map((i,j)=>`<div class="mc t${T[i]}"><b class="pct">${pct(odds()[j])} %</b>${art(i,true)}<b class="cnt">${carValue(i).toLocaleString('fr-FR')} pts</b></div>`).join("")+"</div>";
}
$("crates").onclick=e=>{const b=e.target.closest("[data-c]");if(!b||busy)return;crate=+b.dataset.c;LS.s("orb-crate",crate);renderCrates();ui()};
pkInfo=function(){
  $("colinfo").textContent="Collection : "+Object.keys(inv).filter(k=>inv[k]>0).length+"/"+CARS.length+" voitures · "+Object.values(inv).reduce((a,b)=>a+b,0)+" cartes";
  $("p1").disabled=busy||bal<crateCost(1);$("p5").disabled=busy||bal<crateCost(5);
}
async function openPack(n){
  const cost=crateCost(n);if(busy||bal<cost)return;
  busy=true;bal-=cost;ui();say("Ouverture…");
  await eventReady();
  const res=Array.from({length:n},drawCar);
  $("reveal").innerHTML=res.map(i=>`<div class="rc t${T[i]} down">${art(i,true)}</div>`).join("");
  const els=Q("#reveal .rc");
  for(let k=0;k<n;k++){
    await sleep(n>1?350:700);els[k].classList.remove("down");
    if(!inv[res[k]])els[k].insertAdjacentHTML("beforeend",'<em class="new">NOUVEAU</em>');
    inv[res[k]]=(inv[res[k]]||0)+1;
  }
  LS.s("orb-inv",inv);const best=Math.max(...res.map(i=>T[i])),b=res.find(i=>T[i]===best);
  busy=false;end(cost,0,"Caisse "+CRATES[crate].n);say("Meilleure carte : "+CARS[b].n+" ("+TN[best]+")",best>=3?"win":"");pkInfo();ui();
  if(best>=5){const f=document.createElement("div");f.className="exo-flash";f.textContent="✦ EXOTIQUE ✦";document.body.append(f);setTimeout(()=>f.remove(),3200)}
}
$("p1").onclick=()=>openPack(1);$("p5").onclick=()=>openPack(5);
renderCrates();pkInfo();
