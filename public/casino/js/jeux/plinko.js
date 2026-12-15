
const PM=[22,6,2.2,1.1,.6,.4,.6,1.1,2.2,6,22],PR=10,PDX=44;
// Dessin en double résolution (net sur grand écran) dans un repère fixe de 640 × 340.
const PCV=$("pc"),PX=PCV.getContext("2d");PCV.width=1280;PCV.height=680;PX.setTransform(2,0,0,2,0,0);
const plBox=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);x.fill()};
function plDraw(bx,by,hit,trail,pulse){
  const x=PX,acc=ACC();x.clearRect(0,0,640,340);
  for(let r=0;r<PR;r++)for(let j=0;j<=r;j++){
    const px=320+(j-r/2)*PDX,py=36+r*24,near=bx!=null&&Math.hypot(px-bx,py-by)<13;
    x.shadowColor=near?acc:"#ffffff";x.shadowBlur=near?14:4;x.fillStyle=near?acc:"#cfd4e6";
    x.beginPath();x.arc(px,py,near?4.5:3.2,0,7);x.fill();
  }
  x.shadowBlur=0;
  PM.forEach((m,k)=>{
    const cx=320+(k-5)*PDX,on=k===hit,col=m>=5?acc:m>=2?"#ffb02e":m>=1?"#6b7cff":"#343a55";
    x.shadowColor=on?"#ffffff":col;x.shadowBlur=on?22:m>=1?10:0;x.fillStyle=on?"#ffffff":col;
    {const e=on?(pulse||0)*6:0;plBox(x,cx-19-e/2,(on?296:300)-e,38+e,(on?32:28)+e,7)}x.shadowBlur=0;
    x.fillStyle=on||m>=1?"#14091a":"#c3c8dc";x.font="bold 12px system-ui";x.textAlign="center";x.fillText(m+"×",cx,on?317:319);
  });
  (trail||[]).forEach(([tx,ty],k,all)=>{const f=(k+1)/all.length;x.globalAlpha=f*.35;x.fillStyle=acc;x.beginPath();x.arc(tx,ty,2+5*f,0,7);x.fill()});x.globalAlpha=1;
  if(bx!=null){
    const g=x.createRadialGradient(bx-2.5,by-2.5,1,bx,by,8);g.addColorStop(0,"#ffffff");g.addColorStop(.45,acc);g.addColorStop(1,acc);
    x.shadowColor=acc;x.shadowBlur=18;x.fillStyle=g;x.beginPath();x.arc(bx,by,8,0,7);x.fill();x.shadowBlur=0;
  }
}
plDraw();
$("plgo").onclick=async()=>{
  const st=getBet();busy=true;bal-=st;ui();say("La bille tombe…");
  await eventReady();
  const paths=Array.from({length:eventMultiplier()},()=>{let s=0;const pts=[[320,12]];for(let r=0;r<PR;r++){pts.push([320+(s-r/2)*PDX,36+r*24]);if(Math.random()<.5)s++}pts.push([320+(s-PR/2)*PDX,294]);return {s,pts}});
  const {s,pts}=paths.reduce((best,next)=>PM[next.s]>PM[best.s]?next:best);
  const frame=()=>new Promise(r=>requestAnimationFrame(r)),trail=[];
  for(let i=1;i<pts.length;i++){
    // Chaque rebond : petit saut vers le haut puis chute accélérée jusqu'au plot suivant.
    const [x0,y0]=pts[i-1],[x1,y1]=pts[i],t0=performance.now(),dur=i===1?190:150;
    for(let a=0;a<1;){a=Math.min(1,(performance.now()-t0)/dur);const bx=x0+(x1-x0)*a,by=y0+(y1-y0)*a*a-(i>1?9*Math.sin(Math.PI*a):0);trail.push([bx,by]);if(trail.length>9)trail.shift();plDraw(bx,by,undefined,trail);await frame()}
  }
  for(let t0=performance.now(),a=0;a<1;){a=Math.min(1,(performance.now()-t0)/420);plDraw(pts[PR+1][0],pts[PR+1][1],s,null,Math.sin(Math.PI*a));await frame()}
  plDraw(pts[PR+1][0],pts[PR+1][1],s);
  const m=PM[s],g=Math.floor(st*m);busy=false;
  end(st,g,"Plinko","×"+m+" : "+(g>st?"gagné ! +"+(g-st)+" crédits":g===st?"mise rendue.":"tu récupères "+g+" crédits."));ui();
};

