/*
 * Pellet Stock Card for Home Assistant
 * https://github.com/juju35/ha-pellet-stock-card
 *
 * Illustrated Lovelace cards to track pellet and bulk stock: pallet fill level, consumption rate,
 * autonomy, stockout and order deadlines, season requirement, budget tracking, one-tap bag intake
 * with undo, pallet delivery, quick edits, and built-in autonomous history calculations.
 */

export const VERSION = "__VERSION__";

export const ICONS = {
  flame: "M12,2C12.5,5.2 16,7.5 16,11.5A4,4 0 0,1 8,11.5C8,9.9 8.6,8.4 9.5,7.2C9.7,8.3 10.4,9 11.2,9C10.9,6.7 11.3,4.2 12,2M7,17H17V19H7V17M6,20H18V22H6V20Z",
  salt: "M12,2L17.5,7.5L12,13L6.5,7.5L12,2M6.5,10.5L12,16L17.5,10.5L19,12L12,19L5,12L6.5,10.5M5,20H19V22H5V20Z",
  wood: "M5,6H19A2,2 0 0,1 21,8V10A2,2 0 0,1 19,12H5A2,2 0 0,1 3,10V8A2,2 0 0,1 5,6M5,14H19A2,2 0 0,1 21,16V18A2,2 0 0,1 19,20H5A2,2 0 0,1 3,18V16A2,2 0 0,1 5,14M17,8A1,1 0 0,0 16,9A1,1 0 0,0 17,10A1,1 0 0,0 18,9A1,1 0 0,0 17,8M17,16A1,1 0 0,0 16,17A1,1 0 0,0 17,18A1,1 0 0,0 18,17A1,1 0 0,0 17,16Z",
  oil: "M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20M10,14A2,2 0 0,0 12,16V14.5A.5,.5 0 0,1 11.5,14H10Z",
  kibble: "M8.35,3C9.53,2.83 10.78,4.12 11.14,5.9C11.5,7.67 10.85,9.25 9.67,9.43C8.5,9.61 7.24,8.32 6.87,6.54C6.5,4.77 7.17,3.19 8.35,3M15.5,3C16.69,3.19 17.35,4.77 17,6.54C16.62,8.32 15.37,9.61 14.19,9.43C13,9.25 12.35,7.67 12.72,5.9C13.08,4.12 14.33,2.83 15.5,3M3,7.6C4.14,7.11 5.69,8 6.5,9.55C7.26,11.13 7,12.79 5.87,13.28C4.74,13.77 3.2,12.89 2.41,11.32C1.62,9.75 1.9,8.08 3,7.6M21,7.6C22.1,8.08 22.38,9.75 21.59,11.32C20.8,12.89 19.26,13.77 18.13,13.28C17,12.79 16.74,11.13 17.5,9.55C18.31,8 19.86,7.11 21,7.6M12,11C15.5,11 19,14.5 19,18C19,20 17.5,21 15.5,21C14,21 13,20.2 12,20.2C11,20.2 10,21 8.5,21C6.5,21 5,20 5,18C5,14.5 8.5,11 12,11Z",
  minus: "M19,13H5V11H19V13Z",
  plus: "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",
  pallet: "M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5M12,4.15L6.04,7.5L12,10.85L17.96,7.5L12,4.15M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V9.21L13,12.58V19.29L19,15.91Z",
  tune: "M3,17V19H9V17H3M3,5V7H13V5H3M13,21V19H21V17H13V15H11V21H13M7,9V11H3V13H7V15H9V9H7M21,13V11H11V13H21M15,9H17V7H21V5H17V3H15V9Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  close: "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",
  undo: "M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z",
};

export const PRESETS = {
  pellets: { icon: "flame", art: "pallet", titleKey: "preset_pellets", unitKey: "unit_bag", unitsKey: "unit_bags", defaultBatch: 66 },
  salt: { icon: "salt", art: "pallet", titleKey: "preset_salt", unitKey: "unit_bag", unitsKey: "unit_bags", defaultBatch: 40 },
  wood: { icon: "wood", art: "wood", titleKey: "preset_wood", unitKey: "unit_log", unitsKey: "unit_logs", defaultBatch: 100 },
  oil: { icon: "oil", art: "tank", titleKey: "preset_oil", unitKey: "unit_liter", unitsKey: "unit_liters", defaultBatch: 1000 },
  kibble: { icon: "kibble", art: "bin", titleKey: "preset_kibble", unitKey: "unit_bag", unitsKey: "unit_bags", defaultBatch: 10 },
};

export const LANGUAGES = [
  ["en", "English"],
  ["fr", "Français"],
  ["de", "Deutsch"],
  ["es", "Español"],
  ["sr", "Српски"],
  ["sr-Latn", "Srpski (latinica)"],
  ["it", "Italiano"],
  ["nl", "Nederlands"],
  ["pt", "Português (Portugal)"],
  ["pl", "Polski"],
  ["ro", "Română"],
  ["da", "Dansk"],
  ["sv", "Svenska"],
  ["bg", "Български"],
  ["ru", "Русский"],
  ["uk", "Українська"],
  ["hu", "Magyar"],
  ["sk", "Slovenčina"],
  ["cs", "Čeština"],
  ["sl", "Slovenščina"],
  ["lv", "Latviešu"],
  ["el", "Ελληνικά"],
];

// Status pill placement shared across ha-* cards: beside the title when both fit in full,
// else on its own line under the subtitle, else dot alone on the title row.
export const psTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // Fallback to box measurements below when Range is unavailable.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};

export const psPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .pill");
  const text = pill?.querySelector(".ink");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".name");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? psTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (psTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};
