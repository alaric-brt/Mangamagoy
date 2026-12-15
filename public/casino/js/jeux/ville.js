import {
  CITY_BUILDINGS,
  CITY_MAX_LEVEL,
  CITY_OFFLINE_HOURS,
  CITY_STORAGE_KEY,
  CITY_RANKS,
  cityRank,
  claimableCredits,
  collectCity,
  createCity,
  hourlyIncome,
  isBuildingUnlocked,
  normalizeCity,
  settleCity,
  upgradeCost,
} from "../city-rules.js";
import { plotArt, skylineSvg } from "../city-art.js";

const credits = (value) => Math.floor(value).toLocaleString("fr-FR");
let city = settleCity(normalizeCity(LS.g(CITY_STORAGE_KEY, createCity())));
let selected = 0;
let structureKey = "";
let ticks = 0;

const JOURNAL_KEY = "orb-city-journal";
let journal = Array.isArray(LS.g(JOURNAL_KEY, [])) ? LS.g(JOURNAL_KEY, []).slice(0, 30) : [];
let viewKey = "";
let skyKey = "";
function logEvent(text) {
  journal.unshift({ t: Date.now(), text });
  journal = journal.slice(0, 30);
  LS.s(JOURNAL_KEY, journal);
}

// Panorama : toujours visible, redessiné quand la ville change.
let fresh = -1;
function renderSky() {
  const rank = cityRank(city.levels);
  $("city-skyline").innerHTML = skylineSvg({
    buildings: CITY_BUILDINGS,
    levels: city.levels,
    name: city.name,
    rank: rank.name,
    total: rank.total,
    unlocked: CITY_BUILDINGS.map((b) => isBuildingUnlocked(b, city.levels)),
    fresh,
  });
  fresh = -1;
}
function renderView() {
  const rank = cityRank(city.levels);
  const total = rank.total;
  $("city-steps").innerHTML = CITY_RANKS.map((r) => {
    const done = total >= r.at, cur = r.name === rank.name;
    return `<li class="${done ? "done" : ""} ${cur ? "cur" : ""}"><b>${r.name}</b><span>${r.at} niveau${r.at > 1 ? "x" : ""}</span></li>`;
  }).join("");
  const fmt = (t) => new Date(t).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  $("city-journal").innerHTML = journal.length
    ? journal.map((e) => `<li><time>${fmt(e.t)}</time>${e.text.replace(/[<&]/g, "")}</li>`).join("")
    : "<li>Aucune construction pour l’instant : bâtis ton premier café !</li>";
}

function showTab(view) {
  $("city-view").hidden = !view;
  $("city-plan").hidden = view;
  $("city-tab-view").setAttribute("aria-selected", String(view));
  $("city-tab-plan").setAttribute("aria-selected", String(!view));
  if (view) renderView();
}
$("city-tab-plan").onclick = () => showTab(false);
$("city-tab-view").onclick = () => showTab(true);

function saveCity() {
  LS.s(CITY_STORAGE_KEY, city);
}

function renderMap() {
  $("city-map").innerHTML = CITY_BUILDINGS.map((building, index) => {
    const level = city.levels[index];
    const unlocked = isBuildingUnlocked(building, city.levels);
    const cost = upgradeCost(building, level);
    const status = level
      ? `+${credits(building.income * level)} / h`
      : unlocked
        ? `Construire · ${credits(cost)} crédits`
        : `${building.unlock} niveaux requis`;
    const label = level
      ? `${building.name}, niveau ${level}, ${building.income * level} crédits par heure`
      : unlocked
        ? `${building.name}, à construire pour ${cost} crédits`
        : `${building.name}, verrouillé jusqu’à ${building.unlock} niveaux de bâtiments`;
    return `<button type="button" class="city-plot ${level ? "" : "is-empty"} ${unlocked ? "" : "is-locked"}" data-building="${index}" aria-pressed="${selected === index}" aria-label="${label}"><span class="city-plot-top"><span>PARCELLE 0${index + 1}</span><b>${level ? `NIV. ${level}` : unlocked ? "LIBRE" : "VERROU"}</b></span>${plotArt(building.id, level)}<span class="city-plot-name">${building.name}</span><span class="city-plot-income">${status}</span></button>`;
  }).join("");
}

function renderDetail() {
  const building = CITY_BUILDINGS[selected];
  const level = city.levels[selected];
  const unlocked = isBuildingUnlocked(building, city.levels);
  const cost = upgradeCost(building, level);
  const nextIncome =
    level < CITY_MAX_LEVEL ? building.income * (level + 1) : building.income * level;
  $("city-detail").innerHTML =
    `<div><span class="city-kicker">PARCELLE 0${selected + 1} · ${unlocked ? (level ? "EN ACTIVITÉ" : "PRÊTE À BÂTIR") : "À DÉBLOQUER"}</span><h2>${building.name}</h2><p>${building.description}</p><div class="city-detail-stats"><span>Production actuelle <b>${credits(building.income * level)} / h</b></span><span>Après amélioration <b>${credits(nextIncome)} / h</b></span></div></div><div class="city-upgrade-box"><button class="go" id="city-upgrade" type="button"></button><small id="city-upgrade-hint"></small></div>`;
}

function refresh(force = false) {
  city = settleCity(city);
  const rate = hourlyIncome(city.levels);
  const rank = cityRank(city.levels);
  const available = claimableCredits(city);
  const capacity = rate * CITY_OFFLINE_HOURS;
  const key = `${selected}:${city.levels.join(",")}`;
  if (force || key !== structureKey) {
    structureKey = key;
    renderMap();
    renderDetail();
  }
  const sk = `${city.levels.join(",")}:${city.name}`;
  if (sk !== skyKey) {
    skyKey = sk;
    renderSky();
  }
  const vk = `${city.levels.join(",")}:${city.name}:${journal.length}:${journal[0]?.t}`;
  if (!$("city-view").hidden && vk !== viewKey) {
    viewKey = vk;
    renderView();
  }
  $("city-rank").textContent = rank.name;
  $("city-levels").textContent = rank.total;
  $("city-income").textContent = `${credits(rate)} / h`;
  $("city-minute").textContent =
    `${(rate / 60).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} / min`;
  $("city-next").textContent = rank.next
    ? `Encore ${rank.next.at - rank.total} niveau${rank.next.at - rank.total > 1 ? "x" : ""} de bâtiments pour devenir ${rank.next.name}.`
    : "Ta mégalopole a atteint le rang le plus prestigieux.";
  $("city-reserve").textContent = credits(available);
  $("city-reserve-bar").style.width =
    `${capacity ? Math.min(100, (city.reserve / capacity) * 100) : 0}%`;
  $("city-cap").textContent = rate
    ? `Réserve pleine à ${credits(capacity)} crédits · ${CITY_OFFLINE_HOURS} h de production.`
    : "Construis un café pour lancer la production.";
  $("city-collect").disabled = available < 1;

  const building = CITY_BUILDINGS[selected];
  const level = city.levels[selected];
  const unlocked = isBuildingUnlocked(building, city.levels);
  const cost = upgradeCost(building, level);
  const button = $("city-upgrade");
  button.disabled = !unlocked || cost === null || bal < cost;
  button.textContent = !unlocked
    ? `DÉBLOQUER À ${building.unlock} NIVEAUX`
    : cost === null
      ? "NIVEAU MAXIMUM ATTEINT"
      : `${level ? `AMÉLIORER AU NIV. ${level + 1}` : "CONSTRUIRE"} · ${credits(cost)} CRÉDITS`;
  $("city-upgrade-hint").textContent = !unlocked
    ? `Améliore tes autres bâtiments : ${rank.total} / ${building.unlock} niveaux.`
    : cost === null
      ? "Ce bâtiment est au sommet de sa production."
      : bal < cost
        ? `Il te manque ${credits(cost - bal)} crédits.`
        : `Coût payé une fois · +${credits(building.income)} crédits / h.`;
}

$("city-map").addEventListener("click", (event) => {
  const plot = event.target.closest("[data-building]");
  if (!plot) return;
  selected = Number(plot.dataset.building);
  refresh(true);
});

$("city-detail").addEventListener("click", (event) => {
  if (!event.target.closest("#city-upgrade")) return;
  city = settleCity(city);
  const building = CITY_BUILDINGS[selected];
  const level = city.levels[selected];
  const cost = upgradeCost(building, level);
  if (!isBuildingUnlocked(building, city.levels)) {
    say(`Ce bâtiment demande ${building.unlock} niveaux au total.`, "lose");
    return;
  }
  if (cost === null) {
    say("Ce bâtiment est déjà au niveau maximum.");
    return;
  }
  if (bal < cost) {
    say(`Il te manque ${credits(cost - bal)} crédits pour ce projet.`, "lose");
    return;
  }
  const beforeRank = cityRank(city.levels).name;
  bal -= cost;
  city.levels[selected]++;
  fresh = selected;
  LS.s("orb-bal", bal);
  saveCity();
  const afterRank = cityRank(city.levels).name;
  logEvent(level ? `${building.name} amélioré au niveau ${level + 1}` : `${building.name} construit`);
  if (beforeRank !== afterRank) logEvent(`La ville devient ${afterRank} !`);
  say(
    beforeRank !== afterRank
      ? `${building.name} ouvre ses portes. Ta ville devient ${afterRank} !`
      : level
        ? `${building.name} passe au niveau ${level + 1} : +${credits(building.income)} crédits / h.`
        : `${building.name} est construit : +${credits(building.income)} crédits / h.`,
    "win",
  );
  refresh(true);
  ui();
});

$("city-collect").onclick = () => {
  const result = collectCity(city);
  if (!result.credits) return;
  city = result.city;
  bal += result.credits;
  LS.s("orb-bal", bal);
  saveCity();
  say(`${credits(result.credits)} crédits de revenus municipaux ajoutés à ton solde.`, "win");
  const bank = $("city-bank");
  bank.classList.remove("is-collected");
  void bank.offsetWidth;
  bank.classList.add("is-collected");
  refresh();
  ui();
};

const nameInput = $("city-name");
nameInput.value = city.name;
nameInput.oninput = () => {
  city.name = nameInput.value.slice(0, 24);
  saveCity();
  refresh();
};
nameInput.onchange = () => {
  city.name = city.name.trim() || "Nouvelle Mise";
  nameInput.value = city.name;
  saveCity();
};

document.addEventListener("visibilitychange", () => {
  refresh();
  saveCity();
});
window.addEventListener("pagehide", saveCity);
setInterval(() => {
  refresh();
  if (++ticks % 5 === 0) saveCity();
}, 1000);
refresh(true);
