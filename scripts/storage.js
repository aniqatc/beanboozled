/* ============================================================
   Saved state
   Everything lives in localStorage, so a game survives a
   refresh on the same device. Nothing is sent anywhere.
   ============================================================ */

import { isValidFlavorIndex } from "./flavors.js";

const storageKey = "flavorSpinnerState";

const defaultState = {
  mode: "quick", // "quick" or "players"
  soundEnabled: true,
  quickHistory: [], // flavor indexes, newest first
  players: [], // { id, name } in turn order
  currentPlayerIndex: 0,
  gameSpins: [], // { playerId, flavorIndex, outcome: "tasty" | "gross" | null }, newest first
  awaitingOutcome: false, // true between a spin and the tasty/gross tap
};

export function loadState() {
  const state = structuredClone(defaultState);
  try {
    Object.assign(state, JSON.parse(localStorage.getItem(storageKey) || "{}"));
  } catch (error) {
    // Storage blocked or corrupted: start fresh
  }
  // Drop anything that doesn't match the current flavor list
  state.quickHistory = (state.quickHistory || []).filter(isValidFlavorIndex);
  state.gameSpins = (state.gameSpins || []).filter((spin) => spin && isValidFlavorIndex(spin.flavorIndex));
  state.players = Array.isArray(state.players) ? state.players : [];
  return state;
}

export function saveState(state) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch (error) {
    // Private browsing or full storage: the game still works, it just won't be remembered
  }
}
