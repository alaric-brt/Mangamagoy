import { TOWER_FLOORS, TOWER_LEVELS, floorFactor, safeChance, towerGain, towerLevel, towerMultiplier, trapLayout } from '../tower-rules.js';
const fx=m=>'×'+(m>=100?Math.round(m).toLocaleString('fr-FR'):m.toFixed(2).replace('.',','));
const fr=n=>n.toLocaleString('fr-FR');
const level=()=>tw.on||tw.over?tw.level:towerLevel($("twdiff").value);
$("twdiff").innerHTML=TOWER_LEVELS.map(l=>`<option value="${l.id}">${l.name} · ${fx(floorFactor(l))} par étage</option>`).join('');
$("twdiff").value=LS.g("orb-tw","moyen");if(!$("twdiff").value)$("twdiff").value="moyen";
let lastF=0,shake=false;
function twDraw(){
  const l=level(),rows=[];
  for(let f=TOWER_FLOORS;f>=1;f--){
    const done=tw.rows&&tw.rows[f-1],cur=tw.on&&f===tw.k+1,ghost=done&&done.ghost;
    const tiles=Array.from({length:l.tiles},(_,i)=>{
      const trap=done&&done.traps.includes(i),pickd=done&&!ghost&&done.chosen===i;
      const icon=done?(trap?'💀':'💎'):cur?'?':'';
      return `<button class="twc ${done?(trap?'bomb':'gem'):''} ${pickd?'pick':''} ${ghost?'ghost':''} ${done&&f===lastF?'flip':''}" style="--i:${i}" data-tf="${f}" data-c="${i}" aria-label="Étage ${f}, case ${i+1}" ${cur?'':'disabled'}>${icon}</button>`}).join('');
    const ok=done&&!ghost&&!done.traps.includes(done.chosen),lost=done&&!ghost&&done.traps.includes(done.chosen);
    rows.push(`<div class="twr ${cur?'cur':''} ${ok?'ok':''} ${lost?'lost':''} ${f===TOWER_FLOORS?'top':''}"><b>${f===TOWER_FLOORS?'👑 ':''}${fx(towerMultiplier(l,f))}</b><div class="twt" style="--n:${l.tiles}">${tiles}</div></div>`);
  }
  $("tw").innerHTML=rows.join('');$("tw").classList.toggle('shake',shake);shake=false;lastF=0;
  const k=tw.k||0,pct=k/TOWER_FLOORS*100;
  $("twbar").style.setProperty('--p',pct+'%');
  $("twnow").textContent=tw.on&&k?fr(towerGain(tw.bet,l,k)):"—";
  $("twnext").textContent=tw.on&&k<TOWER_FLOORS?fr(towerGain(tw.bet,l,k+1))+" ("+fx(towerMultiplier(l,k+1))+")":"—";
  $("twfloor").textContent=k+" / "+TOWER_FLOORS;
  $("twcash").textContent=tw.on&&k?"ENCAISSER "+fr(towerGain(tw.bet,l,k)):"ENCAISSER";
  const s=l.tiles-l.traps;
  $("twinfo").textContent=l.name+" : "+s+" case"+(s>1?"s":"")+" sûre"+(s>1?"s":"")+" sur "+l.tiles+" ("+Math.round(safeChance(l)*100)+" %) · sommet : "+fx(towerMultiplier(l,TOWER_FLOORS))+".";
}
// Fin de partie : on dévoile les étages non joués pour montrer où étaient les pièges.
function reveal(){const l=tw.level;for(let f=0;f<TOWER_FLOORS;f++)if(!tw.rows[f])tw.rows[f]={chosen:-1,traps:trapLayout(l,-1,true).slice(0,l.traps),ghost:true};tw.over=true}
function twCash(){const l=tw.level,m=towerMultiplier(l,tw.k),g=towerGain(tw.bet,l,tw.k);tw.on=false;reveal();end(tw.bet,g,"Tour",(tw.k===TOWER_FLOORS?"👑 Sommet atteint ! ":"")+"Encaissé à "+fx(m)+" : +"+fr(g-tw.bet)+" crédits");twDraw();ui()}
$("twdiff").onchange=()=>{LS.s("orb-tw",$("twdiff").value);tw={on:false,k:0,rows:[]};twDraw()};
$("twgo").onclick=()=>{
  const st=getBet();if(busy||tw.on||st<1||st>bal)return;bal-=st;LS.s("orb-bal",bal);
  tw={on:true,bet:st,level:towerLevel($("twdiff").value),k:0,rows:[]};say("Choisis une case au 1er étage.");twDraw();ui();
};
$("tw").onclick=async e=>{
  const c=e.target.closest("[data-c]");if(!c||!tw.on||busy||+c.dataset.tf!==tw.k+1)return;
  busy=true;ui();c.classList.add('wait');await eventReady();await sleep(350);busy=false;
  const l=tw.level,chosen=+c.dataset.c,safe=Math.random()<eventChance(safeChance(l));
  tw.rows[tw.k]={chosen,traps:trapLayout(l,chosen,safe)};lastF=tw.k+1;
  if(!safe){tw.on=false;shake=true;reveal();end(tw.bet,0,"Tour","💀 Piège à l'étage "+(tw.k+1)+" : mise perdue.");twDraw();ui();return}
  tw.k++;
  if(tw.k===TOWER_FLOORS){twCash();return}
  say("Étage "+tw.k+" gagné ! Gain actuel "+fx(towerMultiplier(l,tw.k))+" · prochain "+fx(towerMultiplier(l,tw.k+1)),"win");twDraw();ui();
};
$("twcash").onclick=()=>{if(tw.on&&tw.k>0&&!busy)twCash()};
document.addEventListener("keydown",e=>{if(!tw.on||busy||e.target.tagName==="INPUT")return;const n=+e.key;if(n>=1&&n<=tw.level.tiles){document.querySelector(`[data-tf="${tw.k+1}"][data-c="${n-1}"]`)?.click()}else if(e.key==="Enter"&&tw.k>0)twCash()});
twDraw();ui();
