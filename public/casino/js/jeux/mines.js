
mn={on:false};
const mmul=(k,m)=>{let x=.97;for(let i=0;i<k;i++)x*=(25-i)/(25-m-i);return x};
function mnDraw(rev){
  $("mg").innerHTML=Array.from({length:25},(_,i)=>{const op=mn.open&&mn.open.has(i),bomb=rev&&mn.mines&&mn.mines.has(i);
    return `<button class="cell ${op?"gem":""} ${bomb?"bomb":""} ${i===mn.last?"fresh":""}" style="--i:${i%5+Math.floor(i/5)}" data-c="${i}" ${mn.on&&!op?"":"disabled"}>${op?"💎":bomb?"💣":""}</button>`}).join("");
}
function updMn(){const k=mn.k;$("mncash").textContent="ENCAISSER "+Math.floor(mn.bet*mmul(k,mn.m));say(k?"Gain actuel ×"+mmul(k,mn.m).toFixed(2)+" · prochain ×"+mmul(k+1,mn.m).toFixed(2):"Choisis une case.")}
function mnCash(){const m=mmul(mn.k,mn.m),g=Math.floor(mn.bet*m);mn.on=false;mnDraw(true);end(mn.bet,g,"Mines",g>mn.bet?"Encaissé à ×"+m.toFixed(2)+" : +"+(g-mn.bet)+" crédits":"Mise rendue.");ui()}
$("mngo").onclick=()=>{
  const st=getBet(),m=+$("mcnt").value,mines=new Set();bal-=st;
  while(mines.size<m)mines.add(Math.floor(Math.random()*25));
  mn={on:true,bet:st,m,mines,open:new Set(),k:0};mnDraw();updMn();ui();
};
$("mg").onclick=async e=>{
  const c=e.target.closest("[data-c]");if(!c||!mn.on||busy)return;const i=+c.dataset.c;if(mn.open.has(i))return;busy=true;ui();await eventReady();busy=false;
  const probability=(25-mn.m-mn.k)/(25-mn.k), rescue=(eventChance(probability)-probability)/(1-probability);
  if(mn.mines.has(i)&&Math.random()<rescue){const candidates=Array.from({length:25},(_,j)=>j).filter(j=>j!==i&&!mn.open.has(j)&&!mn.mines.has(j));if(candidates.length){mn.mines.delete(i);mn.mines.add(pick(candidates));}}
  if(mn.mines.has(i)){mn.last=i;mn.on=false;mnDraw(true);end(mn.bet,0,"Mines","💣 Boum ! Perdu.");ui();return}
  mn.open.add(i);mn.k++;mn.last=i;
  if(mn.k===25-mn.m){mnCash();return}
  mnDraw();updMn();ui();
};
$("mncash").onclick=()=>{if(mn.on&&mn.k>0)mnCash()};
mnDraw();

