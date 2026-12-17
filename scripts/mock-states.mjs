// Mock Home Assistant states and history for screenshots and tests.
export const NOW = Date.UTC(2026, 1, 18, 14, 0, 0);
const DAY = 86400000;

const st = (state, attrs = {}) => ({
  state: String(state),
  attributes: attrs,
  last_updated: new Date(NOW).toISOString(),
});

export const states = {
  "input_number.pellets_bags_left": st(42, { friendly_name: "Bags left", min: 0, max: 132, step: 1 }),
  "input_number.pellets_bags_warn": st(18, { friendly_name: "Bags left", min: 0, max: 132, step: 1 }),
  "input_number.pellets_bags_crit": st(6, { friendly_name: "Bags left", min: 0, max: 132, step: 1 }),
  "input_number.pellets_pallet_size": st(66, { friendly_name: "Pallet size", min: 1, max: 100, step: 1 }),
  "input_number.pellets_delivery_delay": st(7, { friendly_name: "Delivery delay", min: 0, max: 30, step: 1, unit_of_measurement: "d" }),
  "input_number.pellets_pallet_price": st(345, { friendly_name: "Pallet price", min: 0, max: 1000, step: 5, unit_of_measurement: "€" }),
  "input_number.pellets_spent_season": st(690, { friendly_name: "Spent season", min: 0, max: 5000, step: 1, unit_of_measurement: "€" }),
  "input_button.pellets_take_bag": st("2026-02-18T08:00:00Z", { friendly_name: "Take a bag" }),
  "input_button.pellets_new_pallet": st("2025-11-12T10:00:00Z", { friendly_name: "New pallet" }),
  "sensor.pellets_rate": st("1.4", { unit_of_measurement: "d/bag" }),
  "input_number.salt_bags_left": st(16, { friendly_name: "Salt bags", min: 0, max: 60, step: 1 }),
};

export const history = () => {
  const rows = [];
  let level = 120;
  // 12 weeks of decreasing stock with one mid-season pallet refill
  for (let d = 84; d >= 0; d -= 2) {
    if (d === 42) level += 66;
    level = Math.max(18, level - (d < 30 ? 2 : 1));
    rows.push({ s: String(level), lu: Math.floor((NOW - d * DAY) / 1000) });
  }
  return {
    "input_number.pellets_bags_left": rows,
    "input_number.pellets_bags_warn": rows,
    "input_number.pellets_bags_crit": rows,
    "input_number.salt_bags_left": rows.map((r) => ({ ...r, s: String(Math.max(4, Math.round(Number(r.s) / 3))) })),
  };
};

export const baseConfig = {
  name: "Pellets",
  bags_left: "input_number.pellets_bags_left",
  pallet_size: "input_number.pellets_pallet_size",
  take_bag: "input_button.pellets_take_bag",
  new_pallet: "input_button.pellets_new_pallet",
  rate: "sensor.pellets_rate",
  season_end: "04-25",
  delivery_delay: "input_number.pellets_delivery_delay",
  pallet_price: "input_number.pellets_pallet_price",
  spent_season: "input_number.pellets_spent_season",
  thresholds: { warning_days: 21, critical_days: 10 },
};

export const warnConfig = { ...baseConfig, bags_left: "input_number.pellets_bags_warn" };
export const critConfig = { ...baseConfig, bags_left: "input_number.pellets_bags_crit" };
export const saltConfig = {
  name: "Softener salt",
  preset: "salt",
  bags_left: "input_number.salt_bags_left",
  pallet_size: 40,
  season_end: "12-31",
};
