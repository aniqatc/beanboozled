# BeanBoozled Spinner

A working replacement for the flimsy spinner on a BeanBoozled jelly bean box, with turn tracking so you can see which flavors each player has tried.

<!-- TODO: add a live site link once it's deployed (e.g. GitHub Pages or a subdomain of aniqa.dev) -->

<img src="assets/screenshots/desktop.png" width="800" alt="Desktop layout: the flavor wheel on the left, and on the right the turn banner, a red Spin for Husband button and the Top Banana or Wet Dog result with Tasty and Gross buttons">

| Phone | Phone, dark mode |
| --- | --- |
| <img src="assets/screenshots/mobile.png" width="300" alt="Phone layout mid-game, with the wheel at the top, the Dead Fish result, two player cards showing tried flavors and the spin history"> | <img src="assets/screenshots/mobile-dark.png" width="300" alt="The same phone layout in dark mode, with a deep purple background and yellow headings"> |

## Tech

- HTML, CSS and vanilla JavaScript (ES modules), no build step
- SVG for the wheel, arrow and jelly beans, drawn in code
- Web Audio API for the spin ticks, so there are no sound files
- localStorage to remember players, history and the sound setting
- Google Fonts: Archivo Black and DM Sans

## Features

- **Spin the wheel**: tap the wheel or the Spin button. The arrow slows down over about five seconds and lands on one of the 10 flavor pairs from the 7th edition box.
- **Quick spin mode**: spin and see your last 10 results.
- **Players mode**: add names in turn order. After each spin, tap Tasty or Gross to record which bean the player got, and the turn passes to the next person.
- **Scoreboard**: each player card shows how many of the 10 flavors they've tried, their tasty and gross counts, and a bean grid marking what they got.
- **Game controls**: jump to someone's turn, remove a player, or start a new game (from the Players heading) that keeps the names. Clearing history and starting a new game need a second tap to confirm.
- **Sound and vibration**: a tick as the arrow passes each section, plus a short buzz on Android phones. Sound can be turned off.

## Design

The look comes from the box itself: a yellow striped "carton" background, the purple spinner card, and white panels with a purple outline and drop shadow, like stickers. Buttons press down when tapped. On phones everything stacks in one column with the wheel first; on screens 880px and wider the wheel stays fixed on the left while you play on the right. Dark mode follows your system setting.

## Accessibility

- The wheel is a focusable button; Enter or Space spins it
- The result card is an `aria-live` region, so screen readers announce each result
- Mode and outcome buttons use `aria-pressed` to show which is selected
- With reduced motion turned on, the spin finishes in 0.3 seconds and the result pop is skipped
- Tap targets are at least 44px

## Project structure

```
index.html            Page markup
styles/main.css       All styles, in sections that match the page
scripts/
  main.js             Entry point: turns, rendering and event handlers
  flavors.js          The 10 flavor pairs, colors and name helpers
  wheel.js            Draws the wheel and animates the arrow
  beans.js            Jelly bean SVG and text escaping
  sound.js            Tick sounds and vibration
  storage.js          Loads and saves state in localStorage
assets/screenshots/   README images
```

## Key concepts

- **Turn state as data.** Every spin is saved as `{ playerId, flavorIndex, outcome }`, and the scoreboard, history and bean grids are all worked out from that one list. That keeps removing a player or starting a new game simple.
- **Easing instead of physics.** The arrow picks its landing spot first, then eases out to it, so the result is fair and the slowdown still looks natural. Landing spots are nudged away from the lines between sections so there's never a tie.
- **Escaping user input.** Player names go into HTML strings, so they're escaped first to keep a name like `<b>` from breaking the page.

## Setup

No API keys or accounts needed. Because the scripts are ES modules, the page has to be served over a local server rather than opened as a file:

```bash
git clone https://github.com/aniqatc/beanboozled.git
cd beanboozled
python3 -m http.server 8000
```

Then open http://localhost:8000. Any static server works, for example `npx serve`.

## Changelog

### December 2026

- Initial release: spinner, players mode with tasty/gross tracking, and phone and desktop layouts

---

Unofficial fan project. Not affiliated with Jelly Belly; BeanBoozled is their trademark.
