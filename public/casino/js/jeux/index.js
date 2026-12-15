
const GAMES=[["city","Ma ville","🏙️","revenus passifs 24 h","#25c994,#073c35"],["slots","Machine à sous","🎰","jusqu'à ×300","#ff6a1f,#6b2506"],["bj","Blackjack","🃏","×2,5","#3a7bd5,#0b2a5a"],["rou","Roulette","🎡","×36","#d6364f,#4a0f1c"],["hilo","Hi-Lo","🔺","gains en chaîne","#8e44ad,#2a0f3a"],["rk","Rocket","🚀","jusqu'à ×1000","#ff9f1c,#5a2f00"],["plinko","Plinko","🔻","jusqu'à ×22","#17b890,#04322a"],["mines","Mines","💣","tu choisis le risque","#2ecc71,#0a3a1d"],["tower","Tour","🗼","4 difficultés","#00b4d8,#03263a"],["dice","Dés","🎲","chance réglable","#4c8dff,#0b1e44"],["flip","Pile ou face","🪙","×1,94","#e3b34a,#4a3708"],["scratch","Ticket voitures","🎟️","jusqu'à ×100","#e84393,#4a0f2e"],["pk","Tirages","📦","collection","#5f6bff,#151a52"],["ug","Upgrade","⬆️","vise plus rare","#ffb02e,#4a3200"]];
const URLS={'lobby': 'index', 'slots': 'machine', 'bj': 'blackjack', 'rou': 'roulette', 'hilo': 'hilo', 'rk': 'rocket', 'plinko': 'plinko', 'mines': 'mines', 'tower': 'tour', 'dice': 'des', 'flip': 'pile-ou-face', 'scratch': 'grattage', 'pk': 'tirages', 'ug': 'upgrade', 'city': 'ville'};
// Lobby vitrine : une bannière, trois jeux mis en avant, puis tous les autres.
const FEATURED=["slots","rk","city","bj"];
const tile=g=>{const[a,z]=g[4].split(",");return `<a class="tile" href="${URLS[g[0]]}.html" style="--a:${a};--z:${z}"><span class="e">${g[2]}</span><b>${g[1]}</b><small>${g[3]}</small></a>`};
$("s_lobby").innerHTML=`<div class="hero">
  <div class="hero-t">
    <span class="hero-k">Crédits virtuels · ${GAMES.length} jeux</span>
    <h2>Fais ta <em>dernière mise</em>.</h2>
    <p>Fais tourner les rouleaux, collectionne des voitures rares et construis une ville qui rapporte même quand tu dors.</p>
    <div class="hero-cta"><a class="hero-go" href="machine.html">Lancer la machine à sous</a><a class="hero-alt" href="ville.html">Construire ma ville</a></div>
  </div>
  <div class="hero-art" aria-hidden="true"><span>🎰</span><span>🚀</span><span>🏎️</span></div>
</div>
<h2 class="lob-h">À la une</h2>
<div class="tiles feat">${FEATURED.map(id=>tile(GAMES.find(g=>g[0]===id))).join("")}</div>
<h2 class="lob-h">Tous les jeux</h2>
<div class="tiles" id="tiles">${GAMES.filter(g=>!FEATURED.includes(g[0])).map(tile).join("")}</div>`;
