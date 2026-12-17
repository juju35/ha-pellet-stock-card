// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------
import { pickerDefine } from "./card-picker.js";
import { PelletStockCard, PelletStockMiniCard } from "./cards.js";
import { VERSION } from "./core.js";
import { PelletStockCardEditor, PelletStockMiniCardEditor } from "./visual-editors.js";

export const define = (name, cls) => {
  if (!customElements.get(name)) pickerDefine(name, cls);
};

define("pellet-stock-card", PelletStockCard);
define("pellet-stock-mini-card", PelletStockMiniCard);
define("pellet-stock-card-editor", PelletStockCardEditor);
define("pellet-stock-mini-card-editor", PelletStockMiniCardEditor);

window.customCards = window.customCards || [];
for (const card of [
  {
    type: "pellet-stock-card",
    name: "Pellet Stock Card",
    description: "Illustrated pallet stock gauge, burn rate, autonomy, order deadline, season budget, weekly chart and one-tap bag tracking.",
  },
  {
    type: "pellet-stock-mini-card",
    name: "Pellet Stock Mini Card",
    description: "Compact stock ring, autonomy and order deadline on two lines, with quick -1 action and zoom to the full card.",
  },
]) {
  if (!window.customCards.some((c) => c.type === card.type)) {
    window.customCards.push({ ...card, preview: true, documentationURL: "https://github.com/juju35/ha-pellet-stock-card" });
  }
}

console.info(`%c PELLET-STOCK-CARD %c v${VERSION} `, "color: white; background: #c26d1f; font-weight: 700;", "color: #c26d1f; background: white; font-weight: 700;");
