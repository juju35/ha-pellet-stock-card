// README screenshots (PNG) and animations (GIF) rendered by scripts/screenshots.mjs.
// Every capture has a twin in the opposite theme showing the exact same state.
import { baseConfig, critConfig, saltConfig, warnConfig } from "./mock-states.mjs";

const pair = (base, other = "dark") => [
  { ...base, theme: other === "dark" ? "light" : "dark" },
  { ...base, file: `${base.file}-${other}`, theme: other === "dark" ? "dark" : "light" },
];

export const shots = [
  ...pair({ file: "card", type: "pellet-stock-card", width: 460, config: baseConfig }),
  ...pair({ file: "card-warn", type: "pellet-stock-card", width: 460, config: warnConfig }),
  ...pair({ file: "card-crit", type: "pellet-stock-card", width: 460, config: critConfig }),
  ...pair({ file: "card-salt", type: "pellet-stock-card", width: 460, config: saltConfig }, "light"),
  ...pair({ file: "card-narrow", type: "pellet-stock-card", width: 238, config: warnConfig }),
  ...pair({ file: "mini-card", type: "pellet-stock-mini-card", width: 380, config: warnConfig }),
  ...pair({ file: "mini-card-zoom", type: "pellet-stock-mini-card", width: 460, config: warnConfig, clicks: ["[data-zoom]"] }),
];

export const gifs = [
  ...pair({ file: "crit-pulse", type: "pellet-stock-card", width: 460, config: critConfig, scene: true }),
];
