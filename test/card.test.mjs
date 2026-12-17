import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const {
  STRINGS,
  PRESETS,
  LANGUAGES,
  computeStockModel,
  analyzeHistory,
  resolveSeasonEndMs,
  stockArtSvg,
  ringGaugeSvg,
  PelletStockCard,
  PelletStockMiniCard,
  PelletStockCardEditor,
  PelletStockMiniCardEditor,
} = load();

const DAY = 86400000;
const NOW = Date.UTC(2026, 1, 18, 12, 0, 0);
const st = (state, attrs = {}) => ({ state: String(state), attributes: attrs, last_updated: new Date(NOW).toISOString() });
const hassOf = (states = {}, extra = {}) => ({
  states,
  language: "en",
  locale: { language: "en" },
  config: { currency: "€" },
  themes: { darkMode: false },
  ...extra,
});

const plain = (v) => JSON.parse(JSON.stringify(v));
const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("all 22 languages are present with identical keys and placeholders", () => {
  const langs = LANGUAGES.map(([code]) => code);
  assert.equal(langs.length, 22);
  const enKeys = Object.keys(STRINGS.en).sort();
  for (const code of langs) {
    assert.ok(STRINGS[code], `missing language ${code}`);
    assert.deepEqual(Object.keys(STRINGS[code]).sort(), enKeys, `key mismatch in ${code}`);
    for (const k of enKeys) {
      assert.deepEqual(placeholders(STRINGS[code][k]), placeholders(STRINGS.en[k]), `placeholder mismatch in ${code}.${k}`);
    }
  }
});

test("artwork draws cleanly across all presets and stock levels", () => {
  for (const presetKey of Object.keys(PRESETS)) {
    const preset = PRESETS[presetKey];
    for (const pct of [0, 25, 65, 100, null]) {
      const svg = stockArtSvg({ preset, pct });
      assert.match(svg, /^<svg class="art-svg"/);
      assert.ok(!svg.includes("undefined") && !svg.includes("NaN"), `${presetKey} ${pct}`);
    }
  }
  const ring = ringGaugeSvg(42);
  assert.match(ring, /stroke-dasharray="39\.6 94\.2"/);
});

test("computes autonomous rate, autonomy, deadlines and season order from HA history", () => {
  const rows = [];
  // 20 days ago: 60 bags -> today: 40 bags (20 bags consumed over 20 days = 1.0 d/bag)
  for (let d = 20; d >= 0; d -= 2) {
    rows.push({ s: String(40 + d), lu: Math.floor((NOW - d * DAY) / 1000) });
  }
  const hist = analyzeHistory(rows, { now: NOW });
  assert.ok(Math.abs(hist.daysPerBag - 1.0) < 0.05);
  assert.equal(hist.series.length, 12);

  const hass = hassOf({
    "input_number.bags": st(20, { min: 0, max: 132, step: 1 }),
    "input_number.pallet": st(66),
    "input_number.delay": st(7),
    "input_number.price": st(330, { unit_of_measurement: "€" }),
    "input_number.spent": st(660, { unit_of_measurement: "€" }),
  });

  const model = computeStockModel(
    hass,
    {
      bags_left: "input_number.bags",
      pallet_size: "input_number.pallet",
      delivery_delay: "input_number.delay",
      pallet_price: "input_number.price",
      spent_season: "input_number.spent",
      season_end: "04-25",
    },
    rows,
    NOW,
  );

  assert.equal(model.bagsLeft, 20);
  assert.equal(model.palletSize, 66);
  assert.equal(model.pct, 30);
  assert.equal(model.autonomyDays, 20);
  assert.equal(model.orderInDays, 10); // 20 - 7 - 3
  assert.equal(model.status, "crit");
  assert.match(model.toOrderText, /46 bags|47 bags/);
  assert.ok(model.costPerDay > 4.5 && model.costPerDay < 5.5);
});

test("supports button history when only take_bag timestamps are available", () => {
  const rows = [];
  for (let d = 14; d >= 0; d--) {
    rows.push({ s: new Date(NOW - d * DAY).toISOString(), lu: Math.floor((NOW - d * DAY) / 1000) });
  }
  const hist = analyzeHistory(rows, { now: NOW, isButton: true });
  assert.equal(hist.eventsCount, 14);
  assert.ok(Math.abs(hist.daysPerBag - 1.0) < 0.05);
});

test("reads explicit sensors and frequency units", () => {
  const hass = hassOf({
    "sensor.bags": st(33),
    "sensor.rate": st(7, { unit_of_measurement: "bags/week" }),
    "sensor.auto": st(33),
    "sensor.stockout": st("2026-03-23"),
    "sensor.deadline": st("2026-03-13"),
    "sensor.to_order": st("1 pallet + 1 bag"),
  });
  const model = computeStockModel(
    hass,
    {
      bags_left: "sensor.bags",
      pallet_size: 66,
      rate: "sensor.rate",
      autonomy: "sensor.auto",
      stockout_date: "sensor.stockout",
      order_deadline: "sensor.deadline",
      to_order: "sensor.to_order",
      thresholds: { warning_days: 25, critical_days: 10 },
    },
    null,
    NOW,
  );
  assert.equal(model.daysPerBag, 1);
  assert.equal(model.autonomyDays, 33);
  assert.equal(model.toOrderText, "1 pallet + 1 bag");
  assert.equal(model.status, "warn");
});

test("handles off-season and year-wrap for season_end", () => {
  const winterDec = Date.UTC(2026, 11, 10);
  const endNext = resolveSeasonEndMs(winterDec, "04-25", "10-01");
  assert.equal(new Date(endNext).getFullYear(), 2027);

  const summerJul = Date.UTC(2026, 6, 15);
  assert.equal(resolveSeasonEndMs(summerJul, "04-25", "10-01"), null);
});

test("actions decrement input_number directly, support undo, and record pallet delivery", () => {
  const calls = [];
  const hass = hassOf(
    {
      "input_number.bags": st(12, { min: 0, max: 132, step: 1 }),
      "input_number.spent": st(330, { min: 0, max: 5000, step: 1, unit_of_measurement: "€" }),
    },
    {
      callService: (domain, service, data) => calls.push({ domain, service, data }),
    },
  );
  const card = new PelletStockCard();
  card.setConfig({
    bags_left: "input_number.bags",
    pallet_size: 66,
    pallet_price: 345,
    spent_season: "input_number.spent",
  });
  card.hass = hass;

  // Take 1 bag directly
  card._takeBag(false);
  assert.deepEqual(plain(calls.pop()), { domain: "input_number", service: "set_value", data: { entity_id: "input_number.bags", value: 11 } });
  assert.ok(card._undo);

  // Undo restores 12
  card._undoLast();
  assert.deepEqual(plain(calls.pop()), { domain: "input_number", service: "set_value", data: { entity_id: "input_number.bags", value: 12 } });
  assert.equal(card._undo, null);

  // Pallet delivery requires confirmation by default, then updates stock & spent
  card._deliverPallet(false);
  assert.equal(card._confirm, "pallet");
  card._deliverPallet(true);
  assert.equal(calls.length, 2);
  assert.deepEqual(plain(calls[0]), { domain: "input_number", service: "set_value", data: { entity_id: "input_number.bags", value: 66 } });
  assert.deepEqual(plain(calls[1]), { domain: "input_number", service: "set_value", data: { entity_id: "input_number.spent", value: 675 } });
});

test("mini card renders compact ring and expands via zoom", () => {
  const hass = hassOf({ "input_number.bags": st(33) });
  const mini = new PelletStockMiniCard();
  mini.setConfig({ bags_left: "input_number.bags", pallet_size: 66 });
  mini.hass = hass;
  assert.match(mini.shadowRoot.innerHTML, /50%/);
  assert.doesNotMatch(mini.shadowRoot.innerHTML, /class="popup"/);

  mini._expanded = true;
  mini._render();
  assert.match(mini.shadowRoot.innerHTML, /class="popup"/);
  mini._onOutside();
  assert.equal(mini._expanded, false);
});

test("visual editor flattens thresholds and keeps YAML minimal", () => {
  const editor = new PelletStockCardEditor();
  editor.setConfig({
    name: "Pellets",
    bags_left: "input_number.bags",
    thresholds: { warning_days: 30, critical_days: 5 },
  });
  const flat = editor._flatten(editor._config);
  assert.equal(flat.warning_days, 30);
  assert.equal(flat.critical_days, 5);

  const back = editor._unflatten({
    ...flat,
    season_end: "04-25", // default -> stripped
    warning_days: 21, // default -> stripped
    critical_days: 7,
  });
  assert.equal(back.season_end, undefined);
  assert.deepEqual(plain(back.thresholds), { critical_days: 7 });

  const miniEditor = new PelletStockMiniCardEditor();
  assert.equal(miniEditor.constructor.defaults().zoom, true);
});
