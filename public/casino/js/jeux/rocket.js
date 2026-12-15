
// Rocket partagée : la même fusée pour tous les joueurs, pilotée par le serveur (/api/rocket).
rk={on:false,lock:true,wait:true};let rh=[],rkBoom=0;const RS=.12;
// Dessin en double résolution dans un repère fixe de 640 × 300.
const RCV=$("cv"),RX=RCV.getContext("2d");RCV.width=1280;RCV.height=600;RX.setTransform(2,0,0,2,0,0);
const RSTARS=Array.from({length:46},(_,i)=>[(i*97%640),(i*53%250)+8,.6+(i%3)*.45]);
function rkDraw(m,t,st,label){
  const x=RX,W=640,H=300;x.clearRect(0,0,W,H);
  const col=st==="crash"?"#ff5470":st==="cash"?"#3ddc84":ACC();
  const mt=Math.max(6,t*1.1),mm=Math.exp(RS*mt),px=a=>40+(W-70)*a/mt,py=a=>H-30-(H-60)*(a-1)/(mm-1);
  RSTARS.forEach(([sx,sy,r],i)=>{x.globalAlpha=.25+.5*((i*7)%10)/10;x.fillStyle="#ffffff";x.beginPath();x.arc(sx,sy,r,0,7);x.fill()});x.globalAlpha=1;
  x.font="11px system-ui";x.textAlign="right";x.lineWidth=1;
  for(let k=0;k<=4;k++){const v=1+(mm-1)*k/4,Y=py(v);x.strokeStyle=k?"#ffffff12":"#ffffff30";x.beginPath();x.moveTo(40,Y);x.lineTo(W-20,Y);x.stroke();x.fillStyle="#8d93aa";x.fillText(v.toFixed(v<10?1:0)+"×",34,Y+4)}
  if(t>0){
    const path=()=>{x.beginPath();for(let i=0;i<=80;i++){const a=t*i/80,X=px(a),Y=py(Math.exp(RS*a));i?x.lineTo(X,Y):x.moveTo(X,Y)}};
    path();x.lineTo(px(t),H-30);x.lineTo(px(0),H-30);x.closePath();
    const g=x.createLinearGradient(0,py(m),0,H-30);x.globalAlpha=.4;g.addColorStop(0,col);g.addColorStop(1,"transparent");x.fillStyle=g;x.fill();x.globalAlpha=1;
    path();x.strokeStyle=col;x.lineWidth=4;x.lineCap="round";x.lineJoin="round";x.shadowColor=col;x.shadowBlur=16;x.stroke();x.shadowBlur=0;
  }
  const RXp=px(t),RYp=py(m),now=performance.now();
  if(st==="crash"){
    // Onde de choc : trois anneaux qui s'élargissent à partir du point d'explosion.
    if(!rkBoom)rkBoom=now;const age=(now-rkBoom)/1000;
    for(let k=0;k<3;k++){const a=age-k*.14;if(a>0&&a<1.1){x.globalAlpha=Math.max(0,1-a/1.1);x.strokeStyle=k%2?"#ffd76a":"#ff5470";x.lineWidth=5*(1-a/1.1)+1;x.beginPath();x.arc(RXp,RYp,12+a*150,0,7);x.stroke()}}
    for(let k=0;k<14&&age<.9;k++){const ang=k*.449+1,d=age*(120+k%4*40);x.globalAlpha=Math.max(0,1-age/.9);x.fillStyle=k%3?"#ffb02e":"#fff";x.beginPath();x.arc(RXp+Math.cos(ang)*d,RYp+Math.sin(ang)*d+age*age*60,3-age*2,0,7);x.fill()}
    x.globalAlpha=1;x.fillStyle="#ffffff";x.font="34px serif";x.textAlign="center";x.fillText("💥",RXp,RYp+10);
  }else{
    rkBoom=0;
    const t0=Math.max(0,t-.15),ang=t>0?Math.atan2(py(Math.exp(RS*t))-py(Math.exp(RS*t0)),px(t)-px(t0)):-Math.PI/4;
    if(t>0)for(let k=0;k<9;k++){
      // Flammes : étincelles qui s'éloignent derrière la fusée, le long de sa trajectoire.
      const life=((now/260)+k/9)%1,d=10+life*46,j=Math.sin(k*12.9+now/90)*5*life;
      x.globalAlpha=(1-life)*.9;x.fillStyle=life<.35?"#fff6c8":life<.7?"#ffb02e":"#ff5470";
      x.beginPath();x.arc(RXp-Math.cos(ang)*d-Math.sin(ang)*j,RYp-Math.sin(ang)*d+Math.cos(ang)*j,5*(1-life)+1,0,7);x.fill();
    }
    x.globalAlpha=1;x.save();x.translate(RXp,RYp);x.rotate(ang+Math.PI/4);x.fillStyle="#ffffff";x.font="30px serif";x.textAlign="center";x.textBaseline="middle";x.fillText("🚀",0,0);x.restore();x.textBaseline="alphabetic";
  }
  x.fillStyle=st==="crash"?"#ff5470":st==="cash"?"#3ddc84":"#ffffff";x.font=label?"bold 30px system-ui":"bold 56px system-ui";x.textAlign="center";
  x.shadowColor=st==="crash"||st==="cash"?x.fillStyle:col;x.shadowBlur=label?0:24;
  x.fillText(label||(Math.floor(m*100)/100).toFixed(2)+"×",W/2,H/2+10);x.shadowBlur=0;
}
const rkHist=()=>$("rhist").innerHTML=rh.map(x=>`<span class="${x>=2?"up":"dn"}">${x.toFixed(2)}×</span>`).join("");
(()=>{
  const API="/api/rocket";
  // mine = ma mise sur un vol ({id,s}), gardée dans le navigateur jusqu'au résultat.
  let off=0,cur=null,mine=LS.g("orb-rk",null),phase="",polling=null,syncing=false,cashing=false,cashed=null;
  const now=()=>Date.now()+off;
  function lose(cr){
    const s=mine.s;mine=null;LS.s("orb-rk",null);rk.on=false;
    end(s,0,"Rocket",cr?"💥 Explosion à ×"+cr.toFixed(2)+" : perdu.":"💥 La fusée a explosé sans toi : perdu.");
  }
  function apply(d){
    off=d.now-Date.now();if(!cur||cur.id!==d.id)cashed=null;cur=d;
    rh=(d.crash!=null?[d.crash].concat(d.history):d.history).slice(0,8);rkHist();
    if(mine&&!cashing){if(mine.id!==d.id)lose(0);else if(d.crash!=null)lose(d.crash)}
    phase="";
  }
  async function load(url){const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw 0;return r.json()}
  async function sync(){
    if(syncing)return;syncing=true;
    try{apply(await load(API))}catch(e){await sleep(1000)}
    syncing=false;
  }
  // Le serveur garde la réponse ouverte jusqu'à l'explosion : tout le monde l'apprend au même instant.
  async function waitCrash(id){
    if(polling===id)return;polling=id;
    while(cur&&cur.id===id&&cur.crash==null){try{apply(await load(API+"?wait="+id))}catch(e){await sleep(1000)}}
    polling=null;
  }
  function loop(){
    requestAnimationFrame(loop);
    if(!cur){rkDraw(1,0,"idle","Connexion…");return}
    const t=now();let ph;
    if(cur.crash!=null){ph="crash";rkDraw(cur.crash,Math.log(cur.crash)/RS,"crash");if(t>=cur.end)sync()}
    else if(t<cur.launch){ph="bet";rkDraw(1,0,"idle","Décollage dans "+Math.ceil((cur.launch-t)/1000)+" s")}
    else{
      ph="fly";const s=(t-cur.launch)/1000,m=Math.exp(RS*s);rkDraw(m,s,cashed?"cash":"run");waitCrash(cur.id);
      if(mine&&!cashing)$("cash").textContent="ENCAISSER "+Math.floor(mine.s*m);
    }
    const key=ph+(mine?"m":"")+(cashing?"c":"");
    if(key!==phase){
      const was=phase.replace(/[mc]/g,"");phase=key;
      rk.on=!!mine;rk.lock=ph!=="bet"||!!mine;rk.wait=ph!=="fly"||cashing;ui();
      if(was!==ph){
        if(ph==="bet"&&!mine)say("Mises ouvertes : mise avant le décollage.");
        if(ph==="fly")say(mine?"En vol… encaisse avant l'explosion !":cashed?$("msg").textContent:"Vol en cours : tu pourras miser sur le prochain décollage.",cashed?"win":"");
      }
    }
  }
  $("rkgo").onclick=()=>{
    const s=getBet();if(!cur||rk.lock||mine||s<1||s>bal||now()>=cur.launch)return;
    bal-=s;LS.s("orb-bal",bal);mine={id:cur.id,s};LS.s("orb-rk",mine);phase="";
    say("Mise de "+s+" crédits enregistrée : décollage imminent.");
  };
  $("cash").onclick=async()=>{
    if(!mine||cashing)return;cashing=true;phase="";
    try{
      const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:mine.id})});
      if(!r.ok)throw 0;const d=await r.json();
      if(d.m!=null){
        const s=mine.s,g=Math.floor(s*d.m);mine=null;LS.s("orb-rk",null);rk.on=false;cashed=d.m;
        end(s,g,"Rocket","Encaissé à ×"+d.m.toFixed(2)+" : "+(g>s?"+"+(g-s)+" crédits":"mise rendue"));
      }else if(d.crash!=null)lose(d.crash);
    }catch(e){say("Connexion perdue, réessaie d'encaisser.","lose")}
    cashing=false;phase="";
    if(mine&&cur&&cur.id===mine.id&&cur.crash!=null)lose(cur.crash);
  };
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});
  sync();loop();
})();
