/* ============================================================
   Jelly bean drawing + text escaping
   Shared SVG helpers used by the wheel, result card, player
   cards and history chips.
   ============================================================ */

/* Escape any text that goes into an HTML or SVG string (player names especially) */
export const escapeText = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );

/* One bean shape centered at 0,0 (about 32×22), with specks and a shine */
export function beanMarkup(flavor, scale = 1) {
  let specks = "";
  if (flavor.speck) {
    const speckSpots = [
      [-8, -3],
      [-2, 4],
      [5, -5],
      [9, 3],
      [-10, 4],
      [2, -1],
      [11, -4],
    ];
    specks = speckSpots
      .map(
        ([x, y], index) =>
          `<circle cx="${x}" cy="${y}" r="${index % 2 ? 1.6 : 2.2}" fill="${flavor.speck}"/>`,
      )
      .join("");
  }
  return `<g transform="scale(${scale})">
    <path d="M-15 -4 C-15 -13 -4 -12 1 -8 C6 -5 15 -11 16 -1 C17 9 7 11 0 10 C-9 10 -15 6 -15 -4Z" fill="${flavor.bean}" stroke="#0004" stroke-width=".8"/>
    ${specks}
    <ellipse cx="-6" cy="-6" rx="5" ry="2.2" fill="#fff" opacity=".45" transform="rotate(-15 -6 -6)"/>
  </g>`;
}

/* A bean wrapped in its own small <svg>, for use inside HTML */
export const smallBean = (flavor) =>
  `<svg viewBox="-20 -16 40 32" aria-hidden="true">${beanMarkup(flavor)}</svg>`;
