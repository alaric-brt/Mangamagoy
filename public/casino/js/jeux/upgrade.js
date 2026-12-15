import { carValue, upgradeChance } from '../car-rules.js';
let us={sel:{},tg:null};
const nSel=()=>Object.values(us.sel).reduce((a,b)=>a+b,0);
const stakeOf=()=>Object.entries(us.sel).reduce((s,[k,n])=>s+carValue(k)*n,0);
chanceOf=()=>us.tg==null?0:upgradeChance(stakeOf(),carValue(us.tg),T[us.tg],eventMultiplier());
function renderUg(){
  const s=stakeOf(),ch=chanceOf(),ids=CARS.map((_,i)=>i).sort((a,b)=>CARS[b].p-CARS[a].p);
  $("ivb").innerHTML=ids.filter(i=>inv[i]>0).map(i=>`<div class="mc t${T[i]} ${us.sel[i]?"sel":""}" data-i="${i}">${art(i,true)}<b class="cnt">${us.sel[i]||0}/${inv[i]}</b></div>`).join("")||'<div class="small">Aucune carte : ouvre des caisses dans Tirages.</div>';
  $("tgb").innerHTML=ids.map(i=>`<div class="mc t${T[i]} ${us.tg===i?"sel":""} ${carValue(i)<=s?"dim":""}" data-t="${i}">${art(i,true)}<b class="cnt">${carValue(i).toLocaleString('fr-FR')} pts</b></div>`).join("");
  $("ustake").textContent=s.toLocaleString('fr-FR');$("utarget").textContent=us.tg==null?"—":CARS[us.tg].n;$("ucnt").textContent=nSel();
  $("wh").style.setProperty("--ch",ch*360+"deg");$("uchance").textContent=(ch*100).toFixed(1).replace(".",",")+" %";
  $("upg").disabled=busy||ch===0;
}
$("ivb").onclick=e=>{const m=e.target.closest("[data-i]");if(!m||busy)return;const i=m.dataset.i,c=us.sel[i]||0;us.sel[i]=(c<inv[i]&&nSel()<10)?c+1:0;renderUg()};
$("tgb").onclick=e=>{const m=e.target.closest("[data-t]");if(!m||busy||m.classList.contains("dim"))return;us.tg=+m.dataset.t;renderUg()};
$("upg").onclick=async()=>{
  if(busy||!chanceOf())return;busy=true;ui();await eventReady();const ch=chanceOf();
  const r=Math.random(),nd=$("nd"),wh=$("wh"),tg=us.tg;
  wh.classList.remove("won","lost");wh.classList.add("spin");wh.scrollIntoView({block:"center",behavior:"smooth"});
  nd.style.transition="none";nd.style.transform="rotate(0deg)";void nd.offsetWidth;
  nd.style.transition="transform 3.5s cubic-bezier(.12,.7,.1,1)";nd.style.transform="rotate("+(1800+r*360)+"deg)";
  for(const[k,n]of Object.entries(us.sel))inv[k]-=n;
  say("La roue tourne…");await sleep(3700);
  const win=r<ch;if(win)inv[tg]=(inv[tg]||0)+1;
  wh.classList.remove("spin");wh.classList.add(win?"won":"lost");
  LS.s("orb-inv",inv);us.sel={};busy=false;
  say(win?"Upgrade réussi : tu gagnes "+CARS[tg].n+" !":"Raté : les cartes sacrifiées sont perdues.",win?"win":"lose");
  renderUg();pkInfo();ui();
};
renderUg();
