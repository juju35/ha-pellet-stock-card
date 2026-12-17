// ---------------------------------------------------------------------------
// SVG illustrations: pallet / wood / tank / bin and mini-card progress ring
// ---------------------------------------------------------------------------
import { clamp } from "./helpers.js";

const drawStackedGrid = ({ pct, cols, rows, width, padX, baseY, bagH, gapX, gapY, kind }) => {
  const total = cols * rows;
  const filled = pct === null ? 0 : clamp(Math.round((pct / 100) * total), 0, total);
  const itemW = (width - padX * 2 - (cols - 1) * gapX) / cols;
  let items = "";
  let idx = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = padX + c * (itemW + gapX) + (r % 2 === 1 ? 1.5 : 0);
      const y = baseY - (r + 1) * (bagH + gapY);
      if (idx < filled) {
        const isTop = idx === filled - 1;
        if (kind === "wood") {
          const cx = x + itemW / 2;
          const cy = y + bagH / 2;
          items += `<g class="${isTop ? "ps-top" : ""}">
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(itemW - 1).toFixed(1)}" height="${bagH}" rx="${(bagH / 2).toFixed(1)}"
                  fill="var(--ps-wood)" stroke="var(--ps-wood-dark)" stroke-width="1"/>
            <circle cx="${(cx - 2).toFixed(1)}" cy="${cy.toFixed(1)}" r="${Math.max(2, bagH * 0.25).toFixed(1)}" fill="var(--ps-bag-label)" opacity="0.55"/>
          </g>`;
        } else {
          items += `<g class="${isTop ? "ps-top" : ""}">
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(itemW - 1).toFixed(1)}" height="${bagH}" rx="2.5"
                  fill="var(--ps-bag)" stroke="var(--ps-bag-stroke)" stroke-width="1"/>
            <rect x="${(x + 2.5).toFixed(1)}" y="${(y + 2.5).toFixed(1)}" width="${Math.max(4, itemW - 6).toFixed(1)}" height="${Math.max(2, bagH - 5).toFixed(1)}" rx="1"
                  fill="var(--ps-bag-label)" opacity="0.7"/>
          </g>`;
        }
      } else {
        items += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(itemW - 1).toFixed(1)}" height="${bagH}" rx="2.5"
                        fill="none" stroke="var(--secondary-text-color)" stroke-width="0.7" stroke-dasharray="2 2" opacity="0.22"/>`;
      }
      idx++;
    }
  }
  return items;
};

const drawPalletBase = (width, padX, baseY) => {
  const pw = width - padX * 2 + 8;
  const px = padX - 4;
  return `
    <rect x="${px}" y="${baseY}" width="${pw}" height="4" rx="1" fill="var(--ps-wood)" stroke="var(--ps-wood-dark)" stroke-width="0.8"/>
    <rect x="${px + 3}" y="${baseY + 4}" width="8" height="5" fill="var(--ps-wood-dark)"/>
    <rect x="${px + pw / 2 - 4}" y="${baseY + 4}" width="8" height="5" fill="var(--ps-wood-dark)"/>
    <rect x="${px + pw - 11}" y="${baseY + 4}" width="8" height="5" fill="var(--ps-wood-dark)"/>
    <rect x="${px}" y="${baseY + 9}" width="${pw}" height="3" rx="1" fill="var(--ps-wood)" stroke="var(--ps-wood-dark)" stroke-width="0.8"/>
  `;
};

const drawTankOrBin = (pct, kind, width, height) => {
  const fillPct = pct === null ? 0 : clamp(pct, 0, 100);
  const w = 54;
  const h = 54;
  const x = (width - w) / 2;
  const y = height - h - 6;
  const innerH = h - 6;
  const levelH = (innerH * fillPct) / 100;
  const levelY = y + h - 3 - levelH;
  const rx = kind === "tank" ? 8 : 5;
  const clipId = `ps-clip-${kind}`;

  return `
    <defs>
      <clipPath id="${clipId}">
        <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${rx - 2}"/>
      </clipPath>
    </defs>
    ${kind === "tank" ? `<rect x="${x + w / 2 - 6}" y="${y - 4}" width="12" height="5" rx="1.5" fill="var(--ps-wood-dark)"/>` : `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="5" rx="2" fill="var(--ps-wood-dark)"/>`}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="var(--ps-tile)" stroke="var(--ps-wood-dark)" stroke-width="1.5"/>
    <g clip-path="url(#${clipId})">
      <rect x="${x + 2}" y="${levelY.toFixed(1)}" width="${w - 4}" height="${(levelH + 2).toFixed(1)}" fill="var(--ps-bag)" opacity="0.85"/>
      <rect x="${x + 2}" y="${levelY.toFixed(1)}" width="${w - 4}" height="2.5" fill="var(--ps-bag-label)" opacity="0.5"/>
    </g>
    <line x1="${x + w - 10}" y1="${y + 14}" x2="${x + w - 5}" y2="${y + 14}" stroke="var(--secondary-text-color)" stroke-width="1" opacity="0.45"/>
    <line x1="${x + w - 12}" y1="${y + 27}" x2="${x + w - 5}" y2="${y + 27}" stroke="var(--secondary-text-color)" stroke-width="1" opacity="0.45"/>
    <line x1="${x + w - 10}" y1="${y + 40}" x2="${x + w - 5}" y2="${y + 40}" stroke="var(--secondary-text-color)" stroke-width="1" opacity="0.45"/>
  `;
};

export const stockArtSvg = (model, { width = 112, height = 68 } = {}) => {
  const art = model.preset.art;
  if (art === "tank" || art === "bin") {
    return `<svg class="art-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${drawTankOrBin(model.pct, art, width, height)}</svg>`;
  }
  const padX = 10;
  const baseY = height - 13;
  const items = drawStackedGrid({
    pct: model.pct,
    cols: 5,
    rows: 4,
    width,
    padX,
    baseY,
    bagH: 9,
    gapX: 2,
    gapY: 1.5,
    kind: art,
  });
  return `<svg class="art-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${items}${drawPalletBase(width, padX, baseY)}</svg>`;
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
