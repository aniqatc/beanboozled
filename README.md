# BeanBoozled Spinner

A working replacement for the flimsy spinner on a BeanBoozled jelly bean box, with turn tracking so you can see which flavors each player has tried.

<!-- TODO: add a live site link once it's deployed (e.g. GitHub Pages or a subdomain of aniqa.dev) -->

<p align="center">
  <img src="assets/screenshots/desktop.png" width="800" alt="Desktop layout: the flavor wheel on the left, and on the right the turn banner, a red Spin for Husband button and the latest result with Tasty and Gross buttons">
</p>

<p align="center">
  <img src="assets/screenshots/mobile.png" width="280" alt="Phone layout mid-game, with the wheel at the top, the latest result, two player cards showing tried flavors and the spin history">
  &nbsp;&nbsp;
  <img src="assets/screenshots/mobile-dark.png" width="280" alt="The same phone layout in dark mode, with a deep purple background and yellow headings">
</p>

## Features

- Tap the wheel or Spin, and the arrow lands on one of the 10 flavor pairs from the 7th edition box
- Quick spin mode shows your last 10 results
- Players mode takes turns: after each spin, tap Tasty or Gross to record which bean the player got
- Each player's card shows how many of the 10 flavors they've tried and what they got

## Key concepts

- **Turn state as data.** Every spin is saved as `{ playerId, flavorIndex, outcome }`, and the scoreboard, history and bean grids are all worked out from that one list. That keeps removing a player or starting a new game simple.
- **Easing instead of physics.** The arrow picks its landing spot first, then eases out to it, so the result is fair and the slowdown still looks natural. Landing spots are nudged away from the lines between sections so there's never a tie.
- **Escaping user input.** Player names go into HTML strings, so they're escaped first to keep a name like `<b>` from breaking the page.

## Setup

No API keys or accounts needed. The scripts are ES modules, so serve the folder with a local server rather than opening the file directly:

```bash
git clone https://github.com/aniqatc/beanboozled.git
cd beanboozled
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Changelog

### December 2026

- Initial release: spinner, players mode with tasty/gross tracking, and phone and desktop layouts

---

Unofficial fan project. Not affiliated with Jelly Belly; BeanBoozled is their trademark.
