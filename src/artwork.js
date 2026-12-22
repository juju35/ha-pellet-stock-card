// ---------------------------------------------------------------------------
// SVG illustrations: pallet / wood / tank / bin and mini-card progress ring
// ---------------------------------------------------------------------------
import { clamp } from "./helpers.js";

// The illustrated header's picture, 230 × 80 (x 200 to 430), fading in after the text: a wooden shed in front of a fir
// forest, with a sack and a trolley, and the stock at the right. `art`: a pallet of bags, a pile of logs, an oil tank or a
// bin of kibble, emptying with the stock (its missing part stays outlined); a red sign when the stock is critical.
// No ids, so that two cards on a page never share one.
const drawStock = ({ art, icon }, pct, k) => {
  const share = pct === null ? 0 : clamp(pct, 0, 100) / 100;
  if (art === "tank" || art === "bin") {
    const level = 52 * share;
    const oil = art === "tank";
    const body = oil ? k("#e9edf1", "#59636f") : k("#d8e6ee", "#4a5a68");
    const fill = oil ? k("#d9a441", "#b07a2a") : k("#b9793f", "#8a5a30");
    const bits = oil
      ? ""
      : Array.from({ length: 12 }, (_, i) => `<circle cx="${348 + (i % 6) * 9}" cy="${(75 - level + 3 + (i > 5 ? 4 : 0)).toFixed(1)}" r="2.6" fill="${i % 2 ? k("#d99a5c", "#a8703f") : k("#a3652f", "#744822")}"/>`).join("");
    return `<path d="${oil ? "M350 76v4M392 76v4" : "M344 78h54"}" stroke="${k("#59636f", "#8b98a8")}" stroke-width="3.6"/>
      ${oil ? `<path d="M371 20v-8h22" stroke="#d9402f" stroke-width="3" fill="none"/><rect x="363" y="16" width="16" height="6" rx="1.5" fill="#59636f"/>` : `<rect x="338" y="16" width="66" height="7" rx="2" fill="#d9402f"/>`}
      <rect x="342" y="22" width="58" height="56" rx="${oil ? 9 : 4}" fill="${body}" stroke="${k("#8b98a8", "#2b333d")}" stroke-width="1.5"/>
      <svg x="344" y="24" width="54" height="52" viewBox="344 24 54 52"><rect class="ps-top" x="344" y="${(76 - level).toFixed(1)}" width="54" height="54" fill="${fill}"/>${level > 6 ? bits : ""}</svg>
      <path d="M390 34h7M392 44h5M390 54h7M392 64h5" stroke="${k("#59636f", "#dfe5ea")}" stroke-width="1.2" opacity=".7"/>`;
  }
  const filled = clamp(Math.round(share * 16), share > 0 ? 1 : 0, 16);
  const bag =
    icon === "salt"
      ? `<rect width="24.5" height="12" rx="3" fill="${k("#eef4fa", "#9fb2c4")}" stroke="${k("#7fa6c8", "#5b7892")}" stroke-width=".8"/><rect x="5" y="3" width="14.5" height="6" rx="1" fill="#2f80ed"/><circle cx="12.2" cy="6" r="1.8" fill="#fff"/>`
      : `<rect x="0" y="0" width="24.5" height="12" fill="${k("#f6a64a", "#a86a28")}" rx="3" stroke="${k("#c97a1c", "#7a4a18")}" stroke-width=".8"/><rect x="5" y="3" width="14.5" height="6" fill="#fff" rx="1" opacity=".92"/><path d="M12 3.7l2 2.4h-1l1.7 2.2h-5.4l1.7 -2.2h-1Z" fill="#3f8f55"/>`;
  const log = `<rect width="24.5" height="12" rx="6" fill="${k("#a8703f", "#6e4826")}" stroke="${k("#7d4f28", "#452c16")}" stroke-width=".8"/><circle cx="6" cy="6" r="5.2" fill="${k("#ecc48f", "#b98a58")}"/><circle cx="6" cy="6" r="3" fill="none" stroke="${k("#c08d54", "#8a6236")}" stroke-width=".9"/><path d="M13 4h8M14 8h6" stroke="${k("#7d4f28", "#452c16")}" stroke-width=".9"/>`;
  const items = Array.from({ length: 16 }, (_, i) => {
    const x = 320 + (i % 4) * 25.5;
    const y = 60.5 - Math.floor(i / 4) * 12.5;
    return i < filled
      ? `<g transform="translate(${x} ${y})"><g${i === filled - 1 ? ' class="ps-top"' : ""}>${art === "wood" ? log : bag}</g></g>`
      : `<rect x="${x + 1}" y="${y + 1}" width="22" height="10" fill="none" rx="2.5" stroke="${k("#8a6038", "#d9c4a8")}" stroke-width="1.2" stroke-dasharray="3 2.5"/>`;
  }).join("");
  return `<rect x="318" y="73" width="104" height="4" fill="${k("#e3c49a", "#8b6a45")}"/><rect x="322" y="77" width="12" height="3" fill="${k("#a57a4e", "#5b4130")}"/><rect x="364" y="77" width="12" height="3" fill="${k("#a57a4e", "#5b4130")}"/><rect x="406" y="77" width="12" height="3" fill="${k("#a57a4e", "#5b4130")}"/>${items}`;
};

export const stockArtSvg = (model, night = false) => {
  const k = (day, dark) => (night ? dark : day);
  return `<svg class="art-svg" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
    <rect x="200" y="0" width="230" height="80" fill="${k("#cba377", "#413125")}"/>
    <path d="M208 0V80M225 0V80M242 0V80M259 0V80M276 0V80M293 0V80M310 0V80M327 0V80M344 0V80M361 0V80M378 0V80M395 0V80M412 0V80M429 0V80" stroke="${k("#a57a4e", "#2a1f16")}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="224" y="14" width="52" height="66" fill="${k("#dff1f2", "#1f3454")}"/>
    ${night ? `<circle cx="262" cy="24" r="12" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="262" cy="24" r="4" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="260" cy="22.5" r="0.96"/><circle cx="264.2" cy="25.4" r="1.2"/><circle cx="261.4" cy="27.4" r="0.6"/></g>` : `<circle cx="262" cy="24" r="13.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="262" cy="24" r="4.5" fill="#ffb400"/>`}
    <g transform="translate(234 80) scale(0.95)"><path d="M0 -42L9 -26H5L12 -15H7L14 -3H-14L-7 -15H-12L-5 -26H-9Z" fill="${k("#4f9d62", "#2a5a48")}"/><path d="M0 -42L9 -26H5L12 -15H7L14 -3H0Z" fill="${k("#357a4b", "#1f4637")}"/></g>
    <g transform="translate(252 80) scale(1.14)"><path d="M0 -42L9 -26H5L12 -15H7L14 -3H-14L-7 -15H-12L-5 -26H-9Z" fill="${k("#4f9d62", "#2a5a48")}"/><path d="M0 -42L9 -26H5L12 -15H7L14 -3H0Z" fill="${k("#357a4b", "#1f4637")}"/></g>
    <g transform="translate(268 80) scale(0.9)"><path d="M0 -42L9 -26H5L12 -15H7L14 -3H-14L-7 -15H-12L-5 -26H-9Z" fill="${k("#4f9d62", "#2a5a48")}"/><path d="M0 -42L9 -26H5L12 -15H7L14 -3H0Z" fill="${k("#357a4b", "#1f4637")}"/></g>
    <path d="M224 80V14H276V80" stroke="${k("#6b4a2c", "#211810")}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M308 12V74H292M303 14q5 -4 10 0" stroke="#d9402f" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="304" cy="75.5" r="4.5" fill="#24303d"/><circle cx="304" cy="75.5" r="1.7" fill="#8b98a8"/>
    <path d="M282 80q-3 -10 1 -18h16q4 8 1 18Z" fill="${k("#f6a64a", "#a86a28")}" stroke="#c97a1c" stroke-width=".8"/><ellipse cx="291" cy="62" rx="8.5" ry="2.6" fill="${k("#8a5a2c", "#4a3018")}"/><rect x="284" y="60.3" width="3.2" height="1.5" fill="${k("#d9a86a", "#b98a50")}" rx="0.7" transform="rotate(0 285.5 61)"/><rect x="289" y="61.3" width="3.2" height="1.5" fill="${k("#d9a86a", "#b98a50")}" rx="0.7" transform="rotate(37 290.5 62)"/><rect x="294" y="62.3" width="3.2" height="1.5" fill="${k("#d9a86a", "#b98a50")}" rx="0.7" transform="rotate(74 295.5 63)"/><rect x="285" y="60.3" width="3.2" height="1.5" fill="${k("#d9a86a", "#b98a50")}" rx="0.7" transform="rotate(111 286.5 61)"/><rect x="290" y="61.3" width="3.2" height="1.5" fill="${k("#d9a86a", "#b98a50")}" rx="0.7" transform="rotate(148 291.5 62)"/><rect x="295" y="62.3" width="3.2" height="1.5" fill="${k("#d9a86a", "#b98a50")}" rx="0.7" transform="rotate(185 296.5 63)"/><rect x="286" y="60.3" width="3.2" height="1.5" fill="${k("#d9a86a", "#b98a50")}" rx="0.7" transform="rotate(222 287.5 61)"/><rect x="291" y="61.3" width="3.2" height="1.5" fill="${k("#d9a86a", "#b98a50")}" rx="0.7" transform="rotate(259 292.5 62)"/><rect x="296" y="62.3" width="3.2" height="1.5" fill="${k("#d9a86a", "#b98a50")}" rx="0.7" transform="rotate(296 297.5 63)"/>
    ${drawStock(model.preset, model.pct, k)}
    <ellipse cx="350" cy="14" rx="60" ry="30" fill="#ffd98a" opacity="${k("0.05", "0.12")}"/>
    ${model.status === "crit" ? `<g class="ps-sign"><circle cx="318" cy="22" r="8.5" fill="#e5383b" stroke="#fff" stroke-width="1.5"/><path d="M318 17.9v4.300M318 25.800v.1" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/></g>` : ""}
  </svg>`;
};


// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
export const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".hdr");
  const box = banner?.querySelector?.(".art-svg")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

export const ringGaugeSvg = (pct) => {
  const r = 15;
  const circ = 2 * Math.PI * r;
  const val = pct === null ? 0 : clamp(pct, 0, 100);
  const dash = (val / 100) * circ;
  return `<svg width="40" height="40" viewBox="0 0 40 40" class="ring-svg" aria-hidden="true">
    <circle cx="20" cy="20" r="${r}" class="ring-track"/>
    <circle cx="20" cy="20" r="${r}" class="ring-val" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}"/>
  </svg>`;
};
