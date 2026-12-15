(()=>{
const API="/api/classement";
let tok=LS.g("orb-tok","");if(!tok){tok=crypto.randomUUID()+crypto.randomUUID();LS.s("orb-tok",tok)}
let pseudo=LS.g("orb-pseudo",""),last="";
const state=()=>({token:tok,pseudo,balance:bal,best_win:LS.g("orb-best",0),rounds});
async function sync(force){
  if(!pseudo)return;const s=state(),k=JSON.stringify(s);if(!force&&k===last)return;
  try{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:k});if(r.ok)last=k}catch(e){}
}
setInterval(sync,8000);window.addEventListener("pagehide",()=>{if(pseudo)navigator.sendBeacon&&navigator.sendBeacon(API,new Blob([JSON.stringify(state())],{type:"application/json"}))});
sync();
const list=document.getElementById("lblist");if(!list)return;
const inp=document.getElementById("lbpseudo");inp.value=pseudo;
const FMT={balance:v=>v.toLocaleString("fr-FR")+" crédits",best_win:v=>"+"+v.toLocaleString("fr-FR"),rounds:v=>"Niv. "+(1+Math.floor(v/10))+" · "+v+" parties"};
let by="balance";
const esc=t=>t.replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
async function load(){
  try{const r=await fetch(API+"?by="+by);const d=await r.json();
    list.innerHTML=d.players.length?d.players.map((p,i)=>`<li class="${p.pseudo===pseudo?"me":""}"><span class="n">${["🥇","🥈","🥉"][i]||"#"+(i+1)}</span><span class="p">${esc(p.pseudo)}</span><span class="v">${FMT[by](p[by])}</span></li>`).join(""):'<li class="lbempty">Personne pour l\'instant : sois le premier !</li>';
  }catch(e){list.innerHTML='<li class="lbempty">Classement indisponible pour le moment.</li>'}
}
Q("[data-lb]").forEach(b=>b.onclick=()=>{by=b.dataset.lb;Q("[data-lb]").forEach(x=>x.setAttribute("aria-pressed",x===b));load()});
document.getElementById("lbform").onsubmit=async e=>{e.preventDefault();const v=inp.value.trim().slice(0,20);
  if(v.length<2){say("Ton pseudo doit faire au moins 2 caractères.","lose");return}
  pseudo=v;LS.s("orb-pseudo",v);await sync(true);
  if(last)say("Pseudo enregistré, tu es dans le classement !","win");else say("Ce pseudo est peut-être déjà pris, essaie-en un autre.","lose");load()};
load();setInterval(load,15000);
})();
