/* ============================================================
   Flavor Spinner: app entry
   Wires the wheel, turns, scoreboard and history to the page.
   ============================================================ */

import { flavorPairs, segmentColors, goodName, badName } from "./flavors.js";
import { beanMarkup, smallBean, escapeText } from "./beans.js";
import { drawWheel, animateSpin, segmentIndexAt } from "./wheel.js";
import { unlockAudio, playTick, buzz } from "./sound.js";
import { loadState, saveState } from "./storage.js";

/* ---------- Page elements ---------- */
const byId = (id) => document.getElementById(id);
const wheelSvg = byId("wheelSvg");
const arrowSvg = byId("arrowSvg");
const wheelStage = byId("wheelStage");
const spinButton = byId("spinButton");
const resultCard = byId("resultCard");
const historyList = byId("historyList");
const soundToggle = byId("soundToggle");
const turnBanner = byId("turnBanner");
const playersSection = byId("playersSection");
const playerCards = byId("playerCards");
const playerNameInput = byId("playerNameInput");

/* ---------- App state ---------- */
const appState = loadState();
let arrowAngle = 162; // starts pointing at Stinky Socks, like the box
let isSpinning = false;
let lastResultIndex = null;

const persist = () => saveState(appState);
const setArrow = (angle) => {
  arrowSvg.style.transform = `rotate(${angle}deg)`;
};
const emptyResultMarkup = `<div class="result-main"><div class="result-text">
  <p class="result-good">Tap the wheel or hit Spin</p>
  <p class="result-bad">Dare to taste?</p>
</div></div>`;

/* ============================================================
   Players + turns
   ============================================================ */
const inPlayersMode = () => appState.mode === "players" && appState.players.length > 0;
const currentPlayer = () => appState.players[appState.currentPlayerIndex % appState.players.length];

function advanceTurn() {
  if (!appState.players.length) return;
  appState.currentPlayerIndex = (appState.currentPlayerIndex + 1) % appState.players.length;
  appState.awaitingOutcome = false;
}

function addPlayer(name) {
  const trimmedName = name.trim().slice(0, 24);
  if (!trimmedName) return;
  const playerId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  appState.players.push({ id: playerId, name: trimmedName });
  persist();
  renderAll();
}

function removePlayer(playerId) {
  const removedIndex = appState.players.findIndex((player) => player.id === playerId);
  if (removedIndex < 0) return;
  appState.players.splice(removedIndex, 1);
  appState.gameSpins = appState.gameSpins.filter((spin) => spin.playerId !== playerId);
  if (removedIndex < appState.currentPlayerIndex) appState.currentPlayerIndex--;
  if (appState.currentPlayerIndex >= appState.players.length) appState.currentPlayerIndex = 0;
  appState.awaitingOutcome = false;
  persist();
  renderAll();
}

function makePlayerUp(playerId) {
  const playerIndex = appState.players.findIndex((player) => player.id === playerId);
  if (playerIndex < 0 || isSpinning) return;
  appState.currentPlayerIndex = playerIndex;
  appState.awaitingOutcome = false;
  persist();
  renderAll();
}

/* outcome is "tasty" (got the good flavor) or "gross" (got the nasty one) */
function recordOutcome(outcome) {
  const lastSpin = appState.gameSpins[0];
  if (!lastSpin) return;
  lastSpin.outcome = outcome;
  if (appState.awaitingOutcome) advanceTurn();
  persist();
  renderAll();
}

/* ============================================================
   Spinning
   ============================================================ */
function spin() {
  if (isSpinning) return;
  if (appState.mode === "players" && !appState.players.length) {
    playerNameInput.focus();
    return;
  }
  unlockAudio();
  // If the last player never tapped tasty/gross, move on anyway
  if (inPlayersMode() && appState.awaitingOutcome) advanceTurn();
  isSpinning = true;
  spinButton.disabled = true;

  animateSpin({
    startAngle: arrowAngle,
    onAngle: (angle) => {
      arrowAngle = angle;
      setArrow(angle);
    },
    onSegmentChange: (progress) => {
      playTick({ enabled: appState.soundEnabled });
      if (progress > 0.6) buzz(4);
    },
    onFinish: (angle) => finishSpin(segmentIndexAt(angle)),
  });
}

function finishSpin(flavorIndex) {
  isSpinning = false;
  spinButton.disabled = false;
  playTick({ enabled: appState.soundEnabled, pitch: 900, length: 0.12, volume: 0.08 });
  buzz([30, 40, 30]);
  if (inPlayersMode()) {
    appState.gameSpins.unshift({ playerId: currentPlayer().id, flavorIndex, outcome: null });
    appState.awaitingOutcome = true;
  } else {
    appState.quickHistory = [flavorIndex, ...appState.quickHistory].slice(0, 10);
  }
  lastResultIndex = flavorIndex;
  persist();
  renderAll(true);
}

/* ============================================================
   Rendering
   ============================================================ */
function renderSoundToggle() {
  soundToggle.textContent = appState.soundEnabled ? "Sound on" : "Sound off";
  soundToggle.setAttribute("aria-pressed", String(appState.soundEnabled));
}

/* Mode switch, "Up next" banner and the spin button label */
function renderModeAndTurn() {
  const playersMode = appState.mode === "players";
  byId("quickModeButton").setAttribute("aria-pressed", String(!playersMode));
  byId("playersModeButton").setAttribute("aria-pressed", String(playersMode));
  playersSection.hidden = !playersMode;

  if (playersMode && appState.players.length) {
    const playerUpNow = currentPlayer();
    const waitingForOutcome = appState.awaitingOutcome;
    turnBanner.hidden = false;
    turnBanner.innerHTML = waitingForOutcome
      ? `<strong>${escapeText(playerUpNow.name)}</strong> is tasting…`
      : `Up next: <strong>${escapeText(playerUpNow.name)}</strong>`;
    const nextPlayer = waitingForOutcome
      ? appState.players[(appState.currentPlayerIndex + 1) % appState.players.length]
      : playerUpNow;
    spinButton.textContent = `Spin for ${nextPlayer.name}`;
  } else if (playersMode) {
    turnBanner.hidden = false;
    turnBanner.textContent = "Add players below to take turns.";
    spinButton.textContent = "Add players first";
  } else {
    turnBanner.hidden = true;
    spinButton.textContent = "Spin!";
  }
}

/* The big result card, plus tasty/gross buttons in players mode */
function renderResult(animate) {
  if (lastResultIndex === null) return;
  const flavor = flavorPairs[lastResultIndex];
  const lastSpin = appState.gameSpins[0];
  let outcomeMarkup = "";

  const spinner = lastSpin && appState.players.find((player) => player.id === lastSpin.playerId);
  if (appState.mode === "players" && spinner && lastSpin.flavorIndex === lastResultIndex) {
    outcomeMarkup = `<p class="outcome-prompt">${escapeText(spinner.name)}, which did you get?</p>
      <div class="outcome-buttons">
        <button class="outcome-tasty" data-outcome="tasty" aria-pressed="${lastSpin.outcome === "tasty"}">Tasty! ${escapeText(goodName(flavor))}</button>
        <button class="outcome-gross" data-outcome="gross" aria-pressed="${lastSpin.outcome === "gross"}">Gross! ${escapeText(badName(flavor))}</button>
      </div>`;
  }

  resultCard.innerHTML = `<div class="result-main">${smallBean(flavor)}
    <div class="result-text">
      <p class="result-good">${escapeText(flavor.goodLines.join(" "))} or…</p>
      <p class="result-bad">${escapeText(flavor.bad)}</p>
    </div></div>${outcomeMarkup}`;

  if (animate) {
    resultCard.classList.remove("pop");
    void resultCard.offsetWidth; // restart the animation
    resultCard.classList.add("pop");
  }
}

/* One card per player: stats plus a 10-bean grid of what they've tried */
function renderPlayerCards() {
  if (!appState.players.length) {
    playerCards.innerHTML = `<p class="empty-note">No players yet. Add everyone who's playing, in turn order.</p>`;
    return;
  }

  playerCards.innerHTML = appState.players
    .map((player, playerIndex) => {
      const playerSpins = appState.gameSpins.filter((spin) => spin.playerId === player.id);
      const tastyCount = playerSpins.filter((spin) => spin.outcome === "tasty").length;
      const grossCount = playerSpins.filter((spin) => spin.outcome === "gross").length;
      const triedFlavors = new Set(playerSpins.map((spin) => spin.flavorIndex));
      const isUp = playerIndex === appState.currentPlayerIndex % appState.players.length;

      const beanCells = flavorPairs
        .map((flavor, flavorIndex) => {
          const spinsOfThisFlavor = playerSpins.filter((spin) => spin.flavorIndex === flavorIndex);
          if (!spinsOfThisFlavor.length) {
            return `<div class="bean-cell untried" title="${escapeText(goodName(flavor))} / ${escapeText(badName(flavor))}">${smallBean(flavor)}<span>Not yet</span></div>`;
          }
          const latestSpin = spinsOfThisFlavor[0];
          const outcomeClass = latestSpin.outcome || "";
          const label =
            latestSpin.outcome === "tasty"
              ? goodName(flavor)
              : latestSpin.outcome === "gross"
                ? badName(flavor)
                : "Spun";
          const timesNote = spinsOfThisFlavor.length > 1 ? ` ×${spinsOfThisFlavor.length}` : "";
          return `<div class="bean-cell ${outcomeClass}">${smallBean(flavor)}<span class="bean-tag">${escapeText(label)}${timesNote}</span></div>`;
        })
        .join("");

      return `<article class="player-card${isUp ? " is-up" : ""}">
        <div class="player-head">
          <div class="player-name">${escapeText(player.name)}${isUp ? "<small>up</small>" : ""}</div>
          <div class="player-tools">
            ${isUp ? "" : `<button data-make-up="${escapeText(player.id)}">Their turn</button>`}
            <button data-remove="${escapeText(player.id)}" aria-label="Remove ${escapeText(player.name)}">Remove</button>
          </div>
        </div>
        <p class="player-stats">Tried ${triedFlavors.size} of 10 · ${tastyCount} tasty · ${grossCount} gross</p>
        <div class="bean-grid">${beanCells}</div>
      </article>`;
    })
    .join("");
}

/* History chips: quick spins, or this game's spins with player names */
function renderHistory() {
  const playersMode = appState.mode === "players";
  byId("historyTitle").textContent = playersMode ? "This game's spins" : "Recent spins";
  const chip = (flavor, content) =>
    `<li style="background:${segmentColors[flavor.segment]}"><svg viewBox="-20 -16 40 32" width="26" height="20" aria-hidden="true">${beanMarkup(flavor)}</svg>${content}</li>`;

  let items;
  if (playersMode) {
    items = appState.gameSpins.slice(0, 15).map((spin) => {
      const flavor = flavorPairs[spin.flavorIndex];
      const player = appState.players.find((candidate) => candidate.id === spin.playerId);
      const label =
        spin.outcome === "tasty"
          ? goodName(flavor)
          : spin.outcome === "gross"
            ? badName(flavor)
            : `${goodName(flavor)} / ${badName(flavor)}`;
      return chip(
        flavor,
        `<span class="who">${escapeText(player ? player.name : "?")}:</span> ${escapeText(label)}`,
      );
    });
  } else {
    items = appState.quickHistory.map((flavorIndex) => {
      const flavor = flavorPairs[flavorIndex];
      return chip(flavor, escapeText(badName(flavor)));
    });
  }
  historyList.innerHTML = items.length ? items.join("") : `<li class="empty">No spins yet.</li>`;
}

function renderAll(animateResult = false) {
  renderModeAndTurn();
  renderResult(animateResult);
  renderPlayerCards();
  renderHistory();
}

/* ============================================================
   Events
   ============================================================ */
spinButton.addEventListener("click", spin);
wheelStage.addEventListener("click", spin);
wheelStage.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    spin();
  }
});

soundToggle.addEventListener("click", () => {
  appState.soundEnabled = !appState.soundEnabled;
  persist();
  renderSoundToggle();
});

function switchMode(mode) {
  if (isSpinning) return;
  appState.mode = mode;
  lastResultIndex = null;
  resultCard.innerHTML = emptyResultMarkup;
  persist();
  renderAll();
}
byId("quickModeButton").addEventListener("click", () => switchMode("quick"));
byId("playersModeButton").addEventListener("click", () => switchMode("players"));

byId("addPlayerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  addPlayer(playerNameInput.value);
  playerNameInput.value = "";
  playerNameInput.focus();
});

resultCard.addEventListener("click", (event) => {
  const outcomeButton = event.target.closest("[data-outcome]");
  if (outcomeButton) recordOutcome(outcomeButton.dataset.outcome);
});

playerCards.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  const turnButton = event.target.closest("[data-make-up]");
  if (removeButton) removePlayer(removeButton.dataset.remove);
  if (turnButton) makePlayerUp(turnButton.dataset.makeUp);
});

/* Two-tap confirm so a stray tap doesn't wipe the game */
function confirmingButton(button, idleText, action) {
  let armed = false;
  let resetTimer = null;
  button.addEventListener("click", () => {
    if (!armed) {
      armed = true;
      button.textContent = "Tap again to confirm";
      resetTimer = setTimeout(() => {
        armed = false;
        button.textContent = idleText;
      }, 3000);
      return;
    }
    clearTimeout(resetTimer);
    armed = false;
    button.textContent = idleText;
    action();
  });
}

confirmingButton(byId("newGameButton"), "New game (keep players)", () => {
  appState.gameSpins = [];
  appState.currentPlayerIndex = 0;
  appState.awaitingOutcome = false;
  switchMode("players");
});

confirmingButton(byId("clearHistory"), "Clear history", () => {
  if (appState.mode === "players") {
    appState.gameSpins = [];
    appState.awaitingOutcome = false;
  } else {
    appState.quickHistory = [];
  }
  switchMode(appState.mode);
});

/* ============================================================
   Start
   ============================================================ */
drawWheel(wheelSvg);
setArrow(arrowAngle);
renderSoundToggle();
renderAll();
