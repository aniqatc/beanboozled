/* ============================================================
   Wheel
   Draws the static flavor wheel into an SVG (viewBox 440×440)
   and handles the spinning arrow animation.
   ============================================================ */

import { flavorPairs, segmentColors, segmentDegrees } from "./flavors.js";
import { beanMarkup, escapeText } from "./beans.js";

const wheelCenter = 220;
const wheelRadius = 200;
const ringColor = "#ffd84a";

/* Angles are measured clockwise from 12 o'clock, the same way the arrow turns */
function pointOnCircle(radius, clockwiseDegrees) {
  const radians = ((clockwiseDegrees - 90) * Math.PI) / 180;
  return [wheelCenter + radius * Math.cos(radians), wheelCenter + radius * Math.sin(radians)];
}

/* ---------- Static wheel ---------- */
export function drawWheel(wheelSvg) {
  let markup = `<circle cx="${wheelCenter}" cy="${wheelCenter}" r="${wheelRadius + 6}" fill="${ringColor}"/>`;

  flavorPairs.forEach((flavor, index) => {
    const startAngle = index * segmentDegrees;
    const endAngle = startAngle + segmentDegrees;
    const [startX, startY] = pointOnCircle(wheelRadius, startAngle);
    const [endX, endY] = pointOnCircle(wheelRadius, endAngle);
    markup += `<path d="M${wheelCenter} ${wheelCenter} L${startX} ${startY} A${wheelRadius} ${wheelRadius} 0 0 1 ${endX} ${endY} Z" fill="${segmentColors[flavor.segment]}"/>`;

    // Text runs along the radius; flip it on the left half so it never reads upside down
    const centerAngle = startAngle + segmentDegrees / 2;
    const lines = [
      ...flavor.goodLines.map((text) => ({ text, className: "good" })),
      { text: flavor.bad, className: "bad" },
    ];
    const lineHeight = 13.5;
    const firstLineOffset = -((lines.length - 1) * lineHeight) / 2;
    const textMarkup = lines
      .map(
        (line, lineIndex) =>
          `<text class="${line.className}" x="0" y="${firstLineOffset + lineIndex * lineHeight}" dominant-baseline="middle" text-anchor="middle" font-size="${line.className === "bad" ? 14 : 12.5}">${escapeText(line.text)}</text>`,
      )
      .join("");
    const flip = centerAngle > 180 ? " rotate(180)" : "";
    markup += `<g class="segment-label" transform="translate(${wheelCenter} ${wheelCenter}) rotate(${centerAngle - 90}) translate(108 0)${flip}">${textMarkup}</g>`;
    markup += `<g transform="translate(${wheelCenter} ${wheelCenter}) rotate(${centerAngle - 90}) translate(176 0) rotate(90)">${beanMarkup(flavor, 1.05)}</g>`;
  });

  markup += `<circle cx="${wheelCenter}" cy="${wheelCenter}" r="${wheelRadius}" fill="none" stroke="${ringColor}" stroke-width="3"/>`;
  wheelSvg.innerHTML = markup;
}

/* ---------- Arrow spin ---------- */
export const segmentIndexAt = (angle) => Math.floor((((angle % 360) + 360) % 360) / segmentDegrees);
const easeOutQuart = (progress) => 1 - Math.pow(1 - progress, 4);

/**
 * Spins the arrow from startAngle to a random landing spot.
 * onSegmentChange fires each time the arrow crosses into a new segment (for ticks),
 * onAngle fires every frame, onFinish gets the final angle.
 */
export function animateSpin({ startAngle, onAngle, onSegmentChange, onFinish }) {
  // Pick a random landing spot, nudged away from the lines between segments
  let landingOffset = Math.random() * 360;
  const distanceIntoSegment = landingOffset % segmentDegrees;
  if (distanceIntoSegment < 3) landingOffset += 3;
  if (distanceIntoSegment > segmentDegrees - 3) landingOffset -= 3;

  const fullTurns = 5 + Math.floor(Math.random() * 4);
  const endAngle = startAngle - (startAngle % 360) + fullTurns * 360 + landingOffset;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reducedMotion ? 300 : 4200 + Math.random() * 1400;
  const startTime = performance.now();
  let lastSegment = segmentIndexAt(startAngle);

  function frame(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const angle = startAngle + (endAngle - startAngle) * easeOutQuart(progress);
    onAngle(angle);
    const currentSegment = segmentIndexAt(angle);
    if (currentSegment !== lastSegment) {
      onSegmentChange(progress);
      lastSegment = currentSegment;
    }
    if (progress < 1) requestAnimationFrame(frame);
    else onFinish(angle);
  }
  requestAnimationFrame(frame);
}
