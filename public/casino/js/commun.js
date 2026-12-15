
const GHOST={},$=id=>document.getElementById(id)||(GHOST[id]=GHOST[id]||document.createElement("div")),Q=s=>[...document.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),pick=a=>a[Math.floor(Math.random()*a.length)];
const eventMultiplier=()=>{const state=window.casinoEvent;return state?.multiplier===2&&Date.now()+(state.offset||0)<Date.parse(state.endsAt)?2:1};
const eventChance=p=>Math.min(1,p*eventMultiplier());
const eventGain=g=>Math.floor(g*eventMultiplier());
const eventReady=()=>window.refreshCasinoEvent?window.refreshCasinoEvent():Promise.resolve();
const LS={g(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

const CARS=[
{n:"Dacia Sandero",w:"Dacia_Sandero",p:1000},{n:"Renault Clio",w:"Renault_Clio",p:2000},
{n:"VW Golf",w:"Volkswagen_Golf",p:3000},{n:"BMW M3",w:"BMW_M3",p:5000},
{n:"Porsche 911",w:"Porsche_911",p:10000},{n:"Audi R8",w:"Audi_R8",p:15000},
{n:"Lamborghini Aventador",w:"Lamborghini_Aventador",p:25000},{n:"Ferrari F40",w:"Ferrari_F40",p:40000},
{n:"Bugatti Chiron",w:"Bugatti_Chiron",p:60000},{n:"McLaren F1",w:"McLaren_F1",p:100000},
{n:"Koenigsegg Jesko",w:"Koenigsegg_Jesko",p:3000000}];
const T=[0,0,0,1,1,2,2,3,3,4,5],TN=["Commune","Peu commune","Rare","Épique","Légendaire","Exotique"],TW=[200,125,50,20,10,0],TM=[8,15,30,80,300,1000];
// L'exotique (poids 0) ne sort que des caisses, jamais au ticket ni à la machine.
// Poids sur 1000 par voiture : Commune 60 %, Peu commune 25 %, Rare 10 %, Épique 4 %, Légendaire 1 %.
const BAG=CARS.flatMap((c,i)=>Array(TW[T[i]]).fill(i));
const eur=p=>p>=1e6?(p/1e6).toLocaleString("fr-FR")+" M€":p.toLocaleString("fr-FR")+" €";
const inner=(id,l)=>{const c=CARS[id];return(c.img?`<img src="${c.img}" alt="${c.n}" onerror="this.outerHTML='<span>'+this.alt+'</span>'">`:`<span>${c.n}</span>`)+(l?`<i>${c.n}<br>${eur(c.p)}</i>`:"")};
const art=(id,l)=>`<div class="art" data-a="${id}" data-l="${l?1:0}" title="${CARS[id].n} · ${eur(CARS[id].p)}">${inner(id,l)}</div>`;
const refresh=()=>Q(".art").forEach(e=>e.innerHTML=inner(+e.dataset.a,+e.dataset.l));
CARS.forEach(c=>fetch("https://en.wikipedia.org/api/rest_v1/page/summary/"+c.w).then(r=>r.json()).then(d=>{c.img=d.thumbnail&&d.thumbnail.source||"";refresh()}).catch(()=>{}));

let bal=LS.g("orb-bal",100),rounds=LS.g("orb-n",0),busy=false,game=document.body.dataset.g,hist=LS.g("orb-h",[]),inv=LS.g("orb-inv",{});
const TITLES={lobby:["LOBBY","Choisis un jeu."],hilo:["HI-LO","La prochaine carte est-elle plus haute ou plus basse ?"],plinko:["PLINKO","Lâche la bille : les bords paient le plus."],tower:["TOUR","Grimpe étage par étage : chaque étage gagné multiplie ton gain."],mines:["MINES","Évite les bombes, encaisse quand tu veux."],dice:["DÉS","Règle ta chance : plus elle est faible, plus le gain est gros."],flip:["PILE OU FACE","Un pari simple à ×1,94."],scratch:["TICKET VOITURES","Trois voitures identiques et c'est gagné."],slots:["MACHINE À SOUS","Aligne les voitures et vise les cases spéciales : joker, tours gratuits, ×2 et coffres."],bj:["BLACKJACK","Approche-toi de 21 sans le dépasser."],rou:["ROULETTE","Couleur, parité ou numéro plein : la bille décide."],rk:["ROCKET","Encaisse avant que la fusée n'explose."],pk:["TIRAGES","Ouvre des caisses pour collectionner des voitures."],ug:["UPGRADE","Sacrifie tes cartes pour viser une voiture plus rare."],city:["MA VILLE","Construis, agrandis et récolte tes revenus passifs."]};
const getBet=()=>Math.max(1,Math.floor(+$("bet").value)||1);
const say=(t,c)=>{const m=$("msg");m.textContent=t;m.className="msg "+(c||"")};
const PACK=50;
function ui(){
  const b=getBet(),act=rk.on||mn.on||hl.on||sc.on||tw.on,can=!busy&&!act&&b>=1&&b<=bal,lock=busy||bj.on||act||slotFree>0;
  $("balv").textContent=bal;$("tot").textContent=b;
  $("lvl").firstChild.textContent="Niv. "+(1+Math.floor(rounds/10));$("xp").style.width=(rounds%10)*10+"%";
  $("spin").disabled=slotFree>0?busy:!can;$("deal").disabled=!can||bj.on||!!bj.lock;
  Q("[data-r]").forEach(x=>x.disabled=!can||!!rou.lock);
  $("hit").disabled=$("stand").disabled=!bj.on||busy||!!bj.wait;
  $("dbl").disabled=!bj.on||busy||!!bj.wait||bj.p.length!==2||bal<bj.bet;
  $("rkgo").disabled=!can||!!rk.lock;$("cash").disabled=!rk.on||!!rk.wait;if(!rk.on||rk.wait)$("cash").textContent="ENCAISSER";
  {const c=typeof crateCost==="function"?crateCost(1):PACK;$("p1").disabled=busy||bal<c;$("p5").disabled=busy||bal<c*5}
  $("upg").disabled=busy||chanceOf()===0;
  $("dgo").disabled=!can;Q("[data-f]").forEach(x=>x.disabled=!can);$("plgo").disabled=!can;
  $("mngo").disabled=!can;$("mncash").disabled=!mn.on||mn.k<1;$("mcnt").disabled=mn.on;
  $("twgo").disabled=!can;$("twcash").disabled=!tw.on||tw.k<1||busy;$("twdiff").disabled=tw.on;
  $("hlgo").disabled=!can;$("hlup").disabled=!hl.on||hl.i>=12;$("hldn").disabled=!hl.on||hl.i<=0;$("hlcash").disabled=!hl.on||hl.n<1;
  $("scgo").disabled=!can;$("scall").disabled=!sc.on;
  Q("#nav .nav,#half,#dbl2,#max,#bet").forEach(x=>x.disabled=lock);
}
function end(stake,gain,name,txt){
  const baseGain=gain;gain=eventGain(gain);if(gain!==baseGain)txt=(txt||'')+' · Événement ×2 : '+gain+' crédits versés.';
  bal+=gain;rounds++;LS.s("orb-bal",bal);LS.s("orb-n",rounds);if(gain-stake>LS.g("orb-best",0))LS.s("orb-best",gain-stake);
  {const pl=LS.g("orb-pl",{}),d=dayKey();pl[d]=(pl[d]||0)+gain-stake;const keep={};[d,dayKey(-1)].forEach(k=>{if(pl[k]!=null)keep[k]=pl[k]});LS.s("orb-pl",keep)}
  hist.unshift({n:name,d:gain-stake});hist=hist.slice(0,6);
  LS.s("orb-h",hist);ticker();
  window.dispatchEvent(new CustomEvent("casino-result",{detail:{stake,gain,game:name}}));
  say(txt||(gain>stake?"Gagné ! +"+(gain-stake)+" crédits":gain===stake?"Mise rendue.":"Perdu, retente ta chance."),gain>stake?"win":gain<stake?"lose":"");
  import("./big-win.js").then(m=>m.maybeCelebrate(stake,gain,name)).catch(()=>{});
}
$("bet").oninput=ui;$("bet").onchange=()=>{$("bet").value=getBet();ui()};
$("half").onclick=()=>{$("bet").value=Math.max(1,Math.floor(getBet()/2));ui()};
$("dbl2").onclick=()=>{$("bet").value=Math.max(1,Math.min(bal,getBet()*2));ui()};
$("max").onclick=()=>{$("bet").value=Math.max(1,bal);ui()};
function dayKey(o){const d=new Date();d.setDate(d.getDate()+(o||0));return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
// Bonus, roue du jour et pertes d'hier : voir recompenses.js (écran « Récompenses »).

// Le fil partagé est chargé sur toutes les pages ; l’historique personnel reste séparé.
function ticker(){};
import('./winners.js');
const RK={A:9,K:8,Q:7,J:6,"10":5,"9":4,"8":3,"7":2,"6":1,"5":0,"4":0,"3":1,"2":2};
const cv=c=>c.r==="A"?11:"JQK".includes(c.r)?10:+c.r;
const cardHTML=(c,h)=>h?'<div class="card back">?</div>':`<div class="card t${T[RK[c.r]]} ${"♥♦".includes(c.s)?"r":""}">${art(RK[c.r])}<b>${c.r}${c.s}</b></div>`;
var rou={lock:false},bj={on:false,p:[],d:[],deck:[],bet:0},rk={on:false},mn={on:false},tw={on:false,k:0},hl={on:false},sc={on:false,rev:new Set()};
var chanceOf=()=>0,pkInfo=()=>{};
// Tours gratuits restants de la machine à sous (machine.js) : la mise est verrouillée et le lancer ne coûte rien.
var slotFree=0;
const ACC=()=>getComputedStyle(document.documentElement).getPropertyValue("--o").trim();
