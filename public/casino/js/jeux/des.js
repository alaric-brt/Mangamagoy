
let dd="under";
const dch=()=>{const t=+$("dt").value;return dd==="under"?t:100-t};
function dinfo(){const c=dch();$("dbar").style.setProperty("--cut",$("dt").value+"%");$("dbar").dataset.d=dd;$("dinfo").textContent="Gagne si le tirage est "+(dd==="under"?"inférieur":"supérieur")+" à "+$("dt").value+" · Chance "+Math.min(100,c*eventMultiplier())+" % · Gain ×"+(97/c).toFixed(2)}
$("dt").oninput=dinfo;
const dSet=u=>{dd=u?"under":"over";$("dsub").setAttribute("aria-pressed",u);$("dsur").setAttribute("aria-pressed",!u);dinfo()};
$("dsub").onclick=()=>dSet(true);$("dsur").onclick=()=>dSet(false);dinfo();
$("dgo").onclick=async()=>{
  const st=getBet(),t=+$("dt").value,c=dch(),el=$("dn");busy=true;bal-=st;ui();say("Les dés roulent…");el.className="bignum roll";const pin=$("dpin");pin.hidden=false;pin.className="dpin";
  await eventReady();
  for(let i=0;i<10;i++){const v=Math.random()*100;el.textContent=v.toFixed(2);pin.style.left=v+"%";await sleep(70+i*12)}
  const success=Math.random()<eventChance(c/100);
  const raw=dd==="under"?(success?Math.random()*t:t+Math.random()*(100-t)):(success?t+Math.random()*(100-t):Math.random()*t);
  const r=Math.floor(raw*100)/100,win=success;
  el.textContent=r.toFixed(2);el.className="bignum "+(win?"ok":"ko");pin.style.left=r+"%";pin.className="dpin "+(win?"ok":"ko");
  const g=win?Math.floor(st*97/c):0;busy=false;
  end(st,g,"Dés",win?"Tirage "+r.toFixed(2)+" : gagné ! +"+(g-st)+" crédits":"Tirage "+r.toFixed(2)+" : perdu.");ui();
};

