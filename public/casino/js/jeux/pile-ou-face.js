
Q("[data-f]").forEach(b=>b.onclick=async()=>{
  const st=getBet(),ch=b.dataset.f,el=$("cn");busy=true;bal-=st;ui();say("La pièce tourne…");
  await eventReady();
  el.textContent="";el.className="cn toss";await sleep(1300);
  const res=Math.random()<eventChance(.5)?ch:(ch==="pile"?"face":"pile");el.textContent=res.toUpperCase();
  const g=res===ch?Math.floor(st*1.94):0;el.className="cn land "+(g?"ok":"ko");busy=false;
  end(st,g,"Pile ou face",res===ch?"C'est "+res+" : gagné ! +"+(g-st)+" crédits":"C'est "+res+" : perdu.");ui();
});

