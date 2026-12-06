/* ============================================================
   Flavor data
   The 10 pairs from the 7th edition wheel, listed clockwise
   starting at 12 o'clock. Each pair has a good flavor and a
   gross look-alike that share the same bean.
   ============================================================ */

export const segmentColors = {
  orange: "#f3784a",
  purple: "#5b2a86",
  black: "#1b1b1d",
  red: "#e3263b",
  teal: "#1fa3a8",
};

export const flavorPairs = [
  { goodLines: ["Pomegranate?"], bad: "Old Bandage?", segment: "orange", bean: "#7a1f3d", speck: "#c4527a" },
  { goodLines: ["Top Banana?"], bad: "Wet Dog?", segment: "purple", bean: "#e8d27c", speck: "#7a4f22" },
  {
    goodLines: ["Toasted", "Marshmallow?"],
    bad: "Stink Bug?",
    segment: "black",
    bean: "#dccbb0",
    speck: "#6b4a3a",
  },
  { goodLines: ["Licorice?"], bad: "Burnt Rubber?", segment: "red", bean: "#1d1a24", speck: null },
  { goodLines: ["Tutti-Fruitti?"], bad: "Stinky Socks?", segment: "teal", bean: "#ddd4ea", speck: "#5b44c0" },
  { goodLines: ["Juicy Pear?"], bad: "Booger?", segment: "orange", bean: "#c9d68a", speck: "#86a046" },
  {
    goodLines: ["Strawberry Banana", "Smoothie?"],
    bad: "Dead Fish?",
    segment: "purple",
    bean: "#f2c6a2",
    speck: "#d0505a",
  },
  { goodLines: ["Berry Blue?"], bad: "Toothpaste?", segment: "black", bean: "#6cc4ec", speck: null },
  { goodLines: ["Cappuccino?"], bad: "Liver & Onions?", segment: "red", bean: "#4a2a2c", speck: "#9a7a6a" },
  { goodLines: ["Peach?"], bad: "Barf?", segment: "teal", bean: "#f2b07a", speck: "#c8603a" },
];

export const segmentCount = flavorPairs.length;
export const segmentDegrees = 360 / segmentCount;

/* Display names without the question mark, e.g. "Top Banana" */
export const goodName = (flavor) => flavor.goodLines.join(" ").replace("?", "");
export const badName = (flavor) => flavor.bad.replace("?", "");

export const isValidFlavorIndex = (index) => Number.isInteger(index) && index >= 0 && index < segmentCount;
