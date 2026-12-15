// Roulette européenne : vrai cylindre (ordre officiel des 37 cases) et tapis de mise.
const REDS=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],col=n=>n===0?"green":REDS.includes(n)?"red":"black";
const ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const SEG=360/37,FILL={red:"#c8102e",black:"#111",green:"#0a8a3a"};
(()=>{const P=(r,a)=>[(r*Math.sin(a*Math.PI/180)).toFixed(2),(-r*Math.cos(a*Math.PI/180)).toFixed(2)];
  let h='<circle r="99" fill="#3a2414"/><circle r="93" fill="#c9962f"/>';
  ORDER.forEach((n,i)=>{const a=i*SEG-SEG/2,b=a+SEG,[x1,y1]=P(90,a),[x2,y2]=P(90,b),[x3,y3]=P(60,b),[x4,y4]=P(60,a),[tx,ty]=P(80,i*SEG);
    h+=`<path d="M${x1} ${y1}A90 90 0 0 1 ${x2} ${y2}L${x3} ${y3}A60 60 0 0 0 ${x4} ${y4}Z" fill="${FILL[col(n)]}" stroke="#c9962f" stroke-width=".6"/><text x="${tx}" y="${ty}" transform="rotate(${i*SEG} ${tx} ${ty})" fill="#fff" font-size="7" font-weight="700" text-anchor="middle" dominant-baseline="middle">${n}</text>`});
  h+='<circle r="60" fill="#5a3a1e"/><circle r="44" fill="#7a5228" stroke="#c9962f" stroke-width="2"/>';
  for(let k=0;k<8;k++){const[x,y]=P(40,k*45);h+=`<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#e8c36a" stroke-width="3" stroke-linecap="round"/>`}
  h+='<circle r="9" fill="#e8c36a"/>';$("rwheel").innerHTML=h})();
const cell=(r,label,cls)=>`<button class="fc ${cls||""}" data-r="${r}">${label}</button>`;
let fh='<div class="fz">'+cell("n0","0","green")+'</div><div class="fn">';
for(let row=3;row>=1;row--)for(let c=0;c<12;c++){const n=c*3+row;fh+=cell("n"+n,n,col(n))}
fh+='</div><div class="fd">'+cell("d1","1<sup>re</sup> 12")+cell("d2","2<sup>e</sup> 12")+cell("d3","3<sup>e</sup> 12")+'</div><div class="fs">'+cell("bas","1-18")+cell("pair","PAIR")+cell("rouge","◆","red")+cell("noir","◆","black")+cell("impair","IMPAIR")+cell("haut","19-36")+'</div>';
$("felt").innerHTML=fh;
let wRot=0;
const win=(k,n)=>{if(k[0]==="n"&&!isNaN(+k.slice(1)))return +k.slice(1)===n?36:0;if(n===0)return 0;
  return ({rouge:col(n)==="red",noir:col(n)==="black",pair:n%2===0,impair:n%2===1,bas:n<=18,haut:n>=19}[k]?2:0)||(k[0]==="d"&&Math.ceil(n/12)===+k[1]?3:0)};
const NAME=k=>k[0]==="n"?"le "+k.slice(1):({rouge:"rouge",noir:"noir",pair:"pair",impair:"impair",bas:"1-18",haut:"19-36",d1:"1re douzaine",d2:"2e douzaine",d3:"3e douzaine"}[k]);
// Roulette partagée : une manche toutes les 30 s, la même bille pour tous (/api/roulette).
rou.lock=true;
(()=>{
  // mine = mes mises de la manche ({round,bets:{case:mise}}), gardées dans le navigateur jusqu'au résultat.
  let off=0,ready=false,mine=LS.g("orb-rou",null),doneRound=-1,CYC=30000,BET=20000;
  const now=()=>Date.now()+off;
  async function get(r){
    const x=await fetch("/api/roulette"+(r!=null?"?r="+r:""),{cache:"no-store"});if(!x.ok)throw 0;
    const d=await x.json();off=d.now-Date.now();CYC=d.cycle;BET=d.bet;return d;
  }
  const chips=()=>Q(".fc").forEach(x=>{const s=mine&&mine.bets[x.dataset.r];x.classList.toggle("chip",!!s);x.title=s?"Ta mise : "+s+" crédits":""});
  function show(n){
    const el=$("rn");el.textContent=n;el.className="rres ring "+col(n);
    Q(".fc").forEach(x=>x.classList.toggle("hit",x.dataset.r==="n"+n));
  }
  async function spin(n){
    const idx=ORDER.indexOf(n),w=$("rwheel"),ball=$("rball"),el=$("rn");
    el.textContent="";el.className="rres ring";Q(".fc").forEach(x=>x.classList.remove("hit"));
    wRot+=360*4+((360-((wRot%360)+idx*SEG)%360)%360);  // la case gagnante finit en haut
    w.style.transform=`rotate(${wRot}deg)`;ball.style.transition="none";ball.style.transform="rotate(0deg)";void ball.offsetWidth;
    ball.style.transition="transform 4.6s cubic-bezier(.12,.7,.2,1)";ball.style.transform="rotate(-1800deg)";ball.classList.remove("drop");void ball.offsetWidth;ball.classList.add("drop");
    await sleep(4800);show(n);
  }
  function settle(n){
    let st=0,g=0;for(const k in mine.bets){st+=mine.bets[k];g+=mine.bets[k]*win(k,n)}
    mine=null;LS.s("orb-rou",null);
    const nm="Le "+n+" "+(n?col(n)==="red"?"rouge":"noir":"vert");
    end(st,g,"Roulette",g>st?nm+" : gagné ! +"+(g-st)+" crédits":g===st?nm+" : mise rendue.":g>0?nm+" : tu récupères "+g+" crédits sur "+st+".":nm+" : perdu.");
  }
  // Récupère le numéro d'une manche fermée, fait tourner la bille puis règle mes mises.
  async function resolve(r,anim){
    let n=null;
    for(let i=0;i<8&&n==null;i++){try{n=(await get(r)).number}catch(e){}if(n==null)await sleep(400)}
    if(n==null){busy=false;ui();setTimeout(()=>{doneRound=Math.min(doneRound,r-1)},2000);return}
    if(anim)await spin(n);else show(n);
    if(mine&&mine.round===r)settle(n);
    busy=false;chips();ui();
  }
  function tick(){
    if(!ready)return;
    const t=now(),r=Math.floor(t/CYC),ph=t-r*CYC,open=ph<BET;
    if(mine&&mine.round<r&&doneRound<mine.round){doneRound=mine.round;resolve(mine.round,false)}
    else if(!open&&doneRound<r){doneRound=r;if(mine&&mine.round===r){busy=true;say("Rien ne va plus… la bille tourne !")}resolve(r,CYC-ph>5200)}
    const lock=!open||!!(mine&&mine.round!==r);
    if(lock!==rou.lock){rou.lock=lock;ui()}
    $("rtimer").textContent=open?"Mises ouvertes : encore "+Math.ceil((BET-ph)/1000)+" s":"Rien ne va plus ! Prochaine manche dans "+Math.ceil((CYC-ph)/1000)+" s";
  }
  Q("[data-r]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.r,st=getBet(),r=Math.floor(now()/CYC);
    if(!ready||rou.lock||busy||st<1||st>bal||now()-r*CYC>=BET)return;
    if(!mine)mine={round:r,bets:{}};
    mine.bets[k]=(mine.bets[k]||0)+st;bal-=st;LS.s("orb-bal",bal);LS.s("orb-rou",mine);chips();
    say("Mise de "+mine.bets[k]+" sur "+NAME(k)+". Tu peux encore miser ailleurs.");ui();
  });
  async function start(){
    try{await get();ready=true;chips();tick()}catch(e){$("rtimer").textContent="Table injoignable, nouvelle tentative…";setTimeout(start,2000)}
  }
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)get().catch(()=>{})});
  setInterval(tick,250);start();
})();
