
sc={on:false,rev:new Set()};const SM=[3,5,10,30,100,300];
function scGen(){
  let cells=[],mult=0,w=null;
  if(Math.random()<eventChance(.15)){w=pick(BAG);cells=[w,w,w];while(cells.length<6){const x=pick(BAG);if(x!==w&&cells.indexOf(x,3)<0)cells.push(x)}mult=SM[T[w]]}
  else while(cells.length<6){const x=pick(BAG);if(cells.filter(c=>c===x).length<2)cells.push(x)}
  for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
  return{cells,mult,w};
}
function scDraw(){
  $("sg").innerHTML=Array.from({length:6},(_,i)=>sc.rev.has(i)?`<div class="sc open t${T[sc.cells[i]]} ${i===sc.last?"fresh":""} ${!sc.on&&sc.mult&&sc.cells[i]===sc.w?"hit":""}">${art(sc.cells[i],true)}</div>`:`<button class="sc" data-s="${i}" ${sc.on?"":"disabled"}>?</button>`).join("");
}
function scEnd(){
  sc.on=false;sc.last=-1;const g=sc.bet*sc.mult;scDraw();
  end(sc.bet,g,"Ticket",g?"Trois "+CARS[sc.w].n+" ! +"+(g-sc.bet)+" crédits":"Pas de chance, perdu.");ui();
}
$("scgo").onclick=async()=>{if(busy)return;busy=true;ui();await eventReady();busy=false;const st=getBet();bal-=st;sc=Object.assign(scGen(),{on:true,bet:st,rev:new Set()});scDraw();say("Gratte les cases…");ui()};
$("sg").onclick=e=>{const b=e.target.closest("[data-s]");if(!b||!sc.on)return;sc.last=+b.dataset.s;sc.rev.add(sc.last);scDraw();if(sc.rev.size===6)scEnd()};
$("scall").onclick=async()=>{
  if(!sc.on)return;
  for(let i=0;i<6;i++)if(sc.on&&!sc.rev.has(i)){sc.last=i;sc.rev.add(i);scDraw();await sleep(250)}
  if(sc.on)scEnd();
};
scDraw();

