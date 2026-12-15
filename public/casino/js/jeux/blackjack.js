
// Blackjack à table partagée : jusqu'à 5 joueurs contre le même croupier (/api/blackjack).
// Le serveur garde le paquet et la carte cachée ; cette page affiche la table et envoie mes actions.
bj={on:false,p:[],d:[],deck:[],bet:0,lock:true,wait:true};
function score(h){let t=h.reduce((s,c)=>s+cv(c),0),a=h.filter(c=>c.r==="A").length;while(t>21&&a--)t-=10;return t}
(()=>{
  const API="/api/blackjack",esc=t=>String(t).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
  let tok=LS.g("orb-tok","");if(!tok){tok=crypto.randomUUID()+crypto.randomUUID();LS.s("orb-tok",tok)}
  // mine = ma mise en attente de résultat ({round,stake}), gardée dans le navigateur.
  let off=0,v=null,sending=false,mine=LS.g("orb-bj",null),dr=0,rev=2,myTurn=false;
  const cache={},set=(id,h)=>{if(cache[id]!==h){cache[id]=h;$(id).innerHTML=h}};
  async function call(action,bet){
    const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:tok,pseudo:LS.g("orb-pseudo","")||undefined,action,bet})});
    if(!r.ok)throw 0;const d=await r.json();off=d.now-Date.now();v=d;return d;
  }
  const mini=c=>`<span class="mc ${"♥♦".includes(c.s)?"r":""}">${c.r}${c.s}</span>`;
  function seatHTML(s,done){
    let t="",c="";
    if(done&&s.gain!=null){t=s.gain>s.bet?"+"+(s.gain-s.bet):s.gain===s.bet?"Égalité":"Perdu";c=s.gain>s.bet?"up":s.gain<s.bet?"dn":""}
    else if(s.status==="bust"){t="Dépassé";c="dn"}else if(s.status==="natural"){t="Blackjack !";c="up"}
    else if(s.turn)t="Joue…";else if(s.status==="stand")t="Reste";else t=s.hand.length?"Attend son tour":"A misé";
    return `<div class="seat ${s.turn?"turn":""} ${s.you?"me":""}"><b>${esc(s.name)}${s.you?" (toi)":""}</b>${s.bet} crédits<div>${s.hand.map(mini).join("")}${s.hand.length?" = "+score(s.hand):""}</div><em class="${c}">${t}</em></div>`;
  }
  function status(){
    if(!v)return;const left=Math.max(0,Math.ceil((v.deadline-Date.now()-off)/1000)),t=v.seats.find(s=>s.turn);
    $("bjst").textContent=v.phase==="idle"?"Table libre : mise pour ouvrir une manche.":
      v.phase==="betting"?"Mises ouvertes : distribution dans "+left+" s":
      v.phase==="playing"?(t&&t.you?"À toi de jouer ("+left+" s)":"Au tour de "+(t?t.name:"…")+" ("+left+" s)"):
      "Manche terminée : nouvelle manche dans un instant.";
  }
  function render(){
    if(!v)return;mine=LS.g("orb-bj",null);
    const me=v.seats.find(s=>s.you),done=v.phase==="done";
    // Une ancienne manche que j'ai quittée en cours : je la règle avec le résultat gardé par le serveur.
    if(mine&&mine.round!==v.round){
      // Résultat trop ancien pour être retrouvé : la mise est rendue plutôt que perdue.
      const p=v.past.find(x=>x.round===mine.round),st=p?p.stake:mine.stake;
      mine=null;LS.s("orb-bj",null);end(st,p?p.gain:st,"Blackjack");
    }
    // Ma mise (ou mon doublement) est confirmée par la table : je la retire de mes crédits, une seule fois.
    if(me&&(!done||(mine&&mine.round===v.round))){
      const had=mine?mine.stake:0;
      if(me.bet>had){bal-=me.bet-had;LS.s("orb-bal",bal);mine={round:v.round,stake:me.bet};LS.s("orb-bj",mine)}
    }
    if(done&&dr!==v.round){dr=v.round;rev=1}
    const dealt=v.phase==="playing"||done,shown=done?v.dealer.slice(0,Math.max(1,rev)):v.dealer;
    set("dh",shown.map(c=>cardHTML(c)).join("")+(dealt&&shown.length<2?cardHTML(null,true):""));
    $("dv").textContent=shown.length?score(shown):"";
    set("seats",v.seats.map(s=>seatHTML(s,done&&rev>=v.dealer.length)).join(""));
    set("ph",me?me.hand.map(c=>cardHTML(c)).join(""):"");
    $("pv").textContent=me&&me.hand.length?score(me.hand):"";
    if(done&&rev>=v.dealer.length&&mine&&me&&me.gain!=null){
      const st=me.bet,g=me.gain,ps=score(me.hand),ds=score(v.dealer);
      mine=null;LS.s("orb-bj",null);
      end(st,g,"Blackjack",me.status==="natural"?(g>st?"Blackjack ! +"+(g-st)+" crédits":"Blackjack partout : mise rendue."):
        me.status==="bust"?"Tu dépasses 21 : perdu.":g>st?"Gagné ! +"+(g-st)+" crédits":g===st?"Égalité : mise rendue.":"Le croupier l'emporte ("+ds+" contre "+ps+").");
    }
    const turn=!!(me&&me.turn);
    if(turn&&!myTurn)say("À toi de jouer.");
    myTurn=turn;
    bj.on=!!mine;bj.p=me?me.hand:[];bj.bet=me?me.bet:0;bj.wait=!turn||sending;
    bj.lock=!(v.phase==="idle"||v.phase==="betting")||v.full||!!me||sending;
    $("bjstart").disabled=!(v.phase==="betting"&&me)||sending;
    status();ui();
  }
  async function send(action,bet){
    if(sending)return;sending=true;render();
    try{const d=await call(action,bet);if(d.error)say(d.error,"lose");else if(action==="bet")say("Mise enregistrée. Attends les autres joueurs ou lance la distribution.")}
    catch(e){say("Table injoignable, réessaie.","lose")}
    sending=false;render();
  }
  $("deal").onclick=()=>{const st=getBet();if(st>=1&&st<=bal)send("bet",st)};
  $("bjstart").onclick=()=>send("start");
  $("hit").onclick=()=>send("hit");
  $("stand").onclick=()=>send("stand");
  $("dbl").onclick=()=>{if(bal>=bj.bet)send("double")};
  async function poll(){
    if(sending||document.hidden)return;
    try{await call();if(!sending)render()}catch(e){$("bjst").textContent="Table injoignable, nouvelle tentative…"}
  }
  setInterval(poll,1000);setInterval(status,250);
  // Le croupier retourne ses cartes une par une à la fin de la manche.
  setInterval(()=>{if(v&&v.phase==="done"&&rev<v.dealer.length){rev++;render()}},600);
  document.addEventListener("visibilitychange",poll);
  poll();
})();
