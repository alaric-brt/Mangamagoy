
hl={on:false};const RN=["2","3","4","5","6","7","8","9","10","J","Q","K","A"];
const hlShow=i=>$("hlc").innerHTML=cardHTML({r:RN[i],s:pick(["♠","♥","♦","♣"])});
function updHl(){
  const i=hl.i;$("hlcash").textContent="ENCAISSER "+Math.floor(hl.bet*hl.mult);
  $("hlup").textContent=i<12?"Plus haut ×"+(.97*13/(12-i)).toFixed(2):"Plus haut —";
  $("hldn").textContent=i>0?"Plus bas ×"+(.97*13/i).toFixed(2):"Plus bas —";
}
async function hlGuess(up){
  if(busy||!hl.on)return;busy=true;ui();await eventReady();
  const i=hl.i,f=up?(.97*13/(12-i)):(.97*13/i),count=up?12-i:i;
  const success=Math.random()<eventChance(count/13);
  const n=up?(success?i+1+Math.floor(Math.random()*count):Math.floor(Math.random()*(i+1))):(success?Math.floor(Math.random()*count):i+Math.floor(Math.random()*(13-i)));
  busy=false;
  hl.i=n;hlShow(n);
  if(up?n>i:n<i){hl.mult*=f;hl.n++;updHl();say("Bien joué ! Gain actuel ×"+hl.mult.toFixed(2),"win")}
  else{hl.on=false;end(hl.bet,0,"Hi-Lo",n===i?"Même carte : perdu.":"Raté : perdu.")}
  ui();
}
$("hlgo").onclick=()=>{const st=getBet();bal-=st;hl={on:true,bet:st,i:Math.floor(Math.random()*13),mult:1,n:0};hlShow(hl.i);updHl();say("Plus haut ou plus bas ?");ui()};
$("hlup").onclick=()=>hlGuess(true);$("hldn").onclick=()=>hlGuess(false);
$("hlcash").onclick=()=>{if(!hl.on||hl.n<1)return;const g=Math.floor(hl.bet*hl.mult);hl.on=false;end(hl.bet,g,"Hi-Lo","Encaissé à ×"+hl.mult.toFixed(2)+" : +"+(g-hl.bet)+" crédits");ui()};

