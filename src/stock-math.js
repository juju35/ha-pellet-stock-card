// ---------------------------------------------------------------------------
// Stock model, autonomous history analytics and deadline calculations
// ---------------------------------------------------------------------------
import { PRESETS } from "./core.js";
import { clamp, domainOf, num, t, toNum, valid } from "./helpers.js";

export const DAY_MS = 86400000;
export const WEEK_MS = 7 * DAY_MS;
export const DEFAULT_WARNING_DAYS = 21;
export const DEFAULT_CRITICAL_DAYS = 10;
export const DEFAULT_SAFETY_MARGIN = 3;
export const DEFAULT_DELIVERY_DELAY = 7;

const ENTITY_ID_RE = /^[a-z0-9_]+\.[a-z0-9_]+$/;
export const isEntityId = (v) => typeof v === "string" && ENTITY_ID_RE.test(v.trim());

export const resolveField = (hass, rawValue, fallback = null) => {
  if (isEntityId(rawValue)) {
    const id = rawValue.trim();
    const st = hass?.states?.[id];
    const v = num(st);
    return {
      entity: id,
      stateObj: st || null,
      value: v,
      raw: valid(st) ? String(st.state) : null,
      unit: st?.attributes?.unit_of_measurement || "",
      writable: domainOf(id) === "input_number",
      step: toNum(st?.attributes?.step) ?? 1,
      min: toNum(st?.attributes?.min) ?? 0,
      max: toNum(st?.attributes?.max),
      available: valid(st),
    };
  }
  const n = toNum(rawValue);
  if (n !== null) {
    return { entity: null, stateObj: null, value: n, raw: String(n), unit: "", writable: false, step: 1, min: 0, max: null, available: true };
  }
  return { entity: null, stateObj: null, value: fallback, raw: null, unit: "", writable: false, step: 1, min: 0, max: null, available: false };
};

export const parseDateMs = (raw, now) => {
  if (raw === null || raw === undefined || raw === "") return null;
  const s = String(raw).trim();
  const ymd = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymd) return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]), 12, 0, 0).getTime();
  const parsed = Date.parse(s);
  if (Number.isFinite(parsed)) return parsed;
  const n = toNum(s);
  if (n !== null && n >= 0) return now + n * DAY_MS;
  return null;
};

export const parseMonthDay = (str, fallbackMonth, fallbackDay) => {
  const m = String(str || "").trim().match(/^(\d{1,2})[-/](\d{1,2})$/);
  if (!m) return { month: fallbackMonth, day: fallbackDay };
  const month = clamp(Number(m[1]), 1, 12);
  const day = clamp(Number(m[2]), 1, 31);
  return { month, day };
};

export const resolveSeasonEndMs = (now, seasonEndStr = "04-25", seasonStartStr = "10-01") => {
  const d = new Date(now);
  const y = d.getFullYear();
  const start = parseMonthDay(seasonStartStr, 10, 1);
  const end = parseMonthDay(seasonEndStr, 4, 25);

  const endThis = new Date(y, end.month - 1, end.day, 23, 59, 59).getTime();
  const startThis = new Date(y, start.month - 1, start.day, 0, 0, 0).getTime();

  // Winter season wrapping across New Year (e.g. Oct 1 -> Apr 25)
  if (start.month > end.month || (start.month === end.month && start.day > end.day)) {
    if (now <= endThis) return endThis;
    if (now >= startThis) return new Date(y + 1, end.month - 1, end.day, 23, 59, 59).getTime();
    return null; // Off-season
  }

  // Same-year season (e.g. May 1 -> Sep 30)
  if (now >= startThis && now <= endThis) return endThis;
  return null;
};

export const parseRateDaysPerBag = (rateField) => {
  if (!rateField || rateField.value === null || rateField.value <= 0) return null;
  const u = String(rateField.unit || "").toLowerCase();
  // Frequency units ("bags/week", "sacs/sem", "bags/d", "sacs/j") vs inverse ("j/sac", "d/bag")
  if (/(?:\/|\bper\s+)(?:sem|week|wk|w)\b/.test(u)) return 7 / rateField.value;
  if (/(?:\/|\bper\s+)(?:j|d|day)\b/.test(u) && !/^[jd]\//.test(u)) return 1 / rateField.value;
  return rateField.value;
};

// Extracts [timestampMs, numericValueOrEvent] from HA history/history_during_period rows.
export const normalizeHistoryRows = (rows) =>
  (rows || [])
    .map((r) => {
      const ts = r.lu !== undefined ? r.lu * 1000 : Date.parse(r.last_updated || r.last_changed || "");
      const raw = r.s ?? r.state;
      return { ts, raw, num: toNum(raw) };
    })
    .filter((p) => Number.isFinite(p.ts) && p.raw !== undefined && p.raw !== null && !["unknown", "unavailable", ""].includes(String(p.raw)))
    .sort((a, b) => a.ts - b.ts);

export const analyzeHistory = (rows, { now = Date.now(), isButton = false, weeks = 12 } = {}) => {
  const pts = normalizeHistoryRows(rows);
  const events = [];

  if (isButton) {
    // Each state change on an input_button (aside from the initial seed state if identical) is 1 unit taken.
    for (let i = 0; i < pts.length; i++) {
      if (i === 0 && pts.length > 1) continue;
      events.push({ ts: pts[i].ts, qty: 1 });
    }
  } else {
    let prev = null;
    for (const p of pts) {
      if (p.num === null) continue;
      if (prev !== null && p.num < prev) {
        events.push({ ts: p.ts, qty: prev - p.num });
      }
      prev = p.num;
    }
  }

  // Weekly series for the last `weeks` weeks ending with the current week.
  const d = new Date(now);
  const dayOfWeek = (d.getDay() + 6) % 7; // Monday = 0
  const thisMonday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dayOfWeek, 0, 0, 0).getTime();
  const firstMonday = thisMonday - (weeks - 1) * WEEK_MS;

  const series = Array.from({ length: weeks }, (_, i) => ({
    startMs: firstMonday + i * WEEK_MS,
    bags: 0,
    isCurrent: i === weeks - 1,
  }));

  for (const ev of events) {
    const idx = Math.floor((ev.ts - firstMonday) / WEEK_MS);
    if (idx >= 0 && idx < weeks) series[idx].bags += ev.qty;
  }

  // Burn rate: look at the last 30 days (or full recorded span if shorter), fallback to all events.
  let daysPerBag = null;
  if (events.length > 0 && pts.length > 0) {
    const firstSeen = pts[0].ts;
    const recentStart = Math.max(firstSeen, now - 30 * DAY_MS);
    const recentSum = events.filter((e) => e.ts >= recentStart).reduce((acc, e) => acc + e.qty, 0);
    if (recentSum > 0) {
      const spanDays = Math.max(1, (now - recentStart) / DAY_MS);
      daysPerBag = spanDays / recentSum;
    } else {
      const totalSum = events.reduce((acc, e) => acc + e.qty, 0);
      if (totalSum > 0) {
        const spanDays = Math.max(1, (now - firstSeen) / DAY_MS);
        daysPerBag = spanDays / totalSum;
      }
    }
  }

  return { daysPerBag, series, eventsCount: events.length };
};

export const formatToOrder = (hass, config, totalUnits, batchSize, unitLabel, unitsLabel) => {
  if (totalUnits <= 0) return t(hass, config, "order_none");
  const size = Math.max(1, batchSize || 1);
  const pallets = Math.floor(totalUnits / size);
  const rem = Math.ceil(totalUnits % size);
  const unitWord = (n) => (n === 1 ? unitLabel : unitsLabel);
  if (pallets > 0 && rem > 0) {
    const pKey = pallets === 1 ? "pallet_one" : "pallet_many";
    return `${t(hass, config, pKey, { n: pallets })} + ${rem} ${unitWord(rem)}`;
  }
  if (pallets > 0) {
    const pKey = pallets === 1 ? "pallet_one" : "pallet_many";
    return t(hass, config, pKey, { n: pallets });
  }
  return `${rem} ${unitWord(rem)}`;
};

export const computeStockModel = (hass, config = {}, historyRows = null, now = Date.now()) => {
  const presetKey = PRESETS[config.preset] ? config.preset : "pellets";
  const preset = PRESETS[presetKey];

  const unitSingular = config.unit || t(hass, config, preset.unitKey);
  const unitPlural = config.unit_plural || (config.unit ? config.unit : t(hass, config, preset.unitsKey));
  const title = config.name || t(hass, config, preset.titleKey);

  const bagsField = resolveField(hass, config.bags_left);
  const palletSizeField = resolveField(hass, config.pallet_size, preset.defaultBatch);
  const rateField = resolveField(hass, config.rate);
  const autonomyField = resolveField(hass, config.autonomy);
  const stockoutField = resolveField(hass, config.stockout_date);
  const deadlineField = resolveField(hass, config.order_deadline);
  const toOrderField = resolveField(hass, config.to_order);
  const delayField = resolveField(hass, config.delivery_delay, DEFAULT_DELIVERY_DELAY);
  const priceField = resolveField(hass, config.pallet_price);
  const spentField = resolveField(hass, config.spent_season);

  const bagsLeft = bagsField.value;
  const palletSize = Math.max(1, palletSizeField.value ?? preset.defaultBatch);
  const pct = bagsLeft !== null ? clamp(Math.round((bagsLeft / palletSize) * 100), 0, 100) : null;

  const isButtonHistory = !config.bags_left && isEntityId(config.take_bag);
  const hist = historyRows ? analyzeHistory(historyRows, { now, isButton: isButtonHistory }) : { daysPerBag: null, series: [], eventsCount: 0 };

  const sensorRate = parseRateDaysPerBag(rateField);
  const daysPerBag = sensorRate ?? hist.daysPerBag;
  const bagsPerWeek = daysPerBag && daysPerBag > 0 ? 7 / daysPerBag : null;

  let autonomyDays = autonomyField.value;
  if (autonomyDays === null && bagsLeft !== null && daysPerBag !== null) {
    autonomyDays = Math.round(bagsLeft * daysPerBag);
  }

  let stockoutMs = parseDateMs(stockoutField.raw, now);
  if (stockoutMs === null && autonomyDays !== null) {
    stockoutMs = now + autonomyDays * DAY_MS;
  }

  const deliveryDelay = Math.max(0, Math.round(delayField.value ?? DEFAULT_DELIVERY_DELAY));
  const safetyMargin = Math.max(0, Math.round(toNum(config.safety_margin) ?? DEFAULT_SAFETY_MARGIN));

  let orderDeadlineMs = parseDateMs(deadlineField.raw, now);
  if (orderDeadlineMs === null && stockoutMs !== null) {
    orderDeadlineMs = stockoutMs - (deliveryDelay + safetyMargin) * DAY_MS;
  }

  const orderInDays = orderDeadlineMs !== null ? Math.ceil((orderDeadlineMs - now) / DAY_MS) : null;

  const seasonEndStr = config.season_end || "04-25";
  const seasonStartStr = config.season_start || "10-01";
  const seasonEndMs = resolveSeasonEndMs(now, seasonEndStr, seasonStartStr);
  const daysToSeasonEnd = seasonEndMs !== null ? Math.max(0, Math.ceil((seasonEndMs - now) / DAY_MS)) : 0;

  let toOrderText = "—";
  let toOrderUnits = null;
  if (toOrderField.raw !== null) {
    const n = toNum(toOrderField.raw);
    toOrderText = n !== null && !toOrderField.unit ? formatToOrder(hass, config, n, palletSize, unitSingular, unitPlural) : `${toOrderField.raw}${toOrderField.unit ? ` ${toOrderField.unit}` : ""}`;
    toOrderUnits = n;
  } else if (bagsLeft !== null && daysPerBag !== null && daysPerBag > 0) {
    toOrderUnits = Math.max(0, Math.ceil(daysToSeasonEnd / daysPerBag) - bagsLeft);
    toOrderText = formatToOrder(hass, config, toOrderUnits, palletSize, unitSingular, unitPlural);
  }

  const palletPrice = priceField.value;
  const spentSeason = spentField.value;
  const costPerUnit = palletPrice !== null && palletSize > 0 ? palletPrice / palletSize : null;
  const costPerDay = costPerUnit !== null && daysPerBag !== null && daysPerBag > 0 ? costPerUnit / daysPerBag : null;
  const remainingBudget = costPerUnit !== null && toOrderUnits !== null ? toOrderUnits * costPerUnit : null;
  const currency = config.currency || hass?.config?.currency || priceField.unit || spentField.unit || "€";

  const warningDays = toNum(config.thresholds?.warning_days) ?? DEFAULT_WARNING_DAYS;
  const criticalDays = toNum(config.thresholds?.critical_days) ?? DEFAULT_CRITICAL_DAYS;

  let status = "ok";
  let statusText = t(hass, config, "st_ok");
  if (bagsLeft === null && autonomyDays === null) {
    status = "no_data";
    statusText = t(hass, config, "st_no_data");
  } else {
    const refDays = orderInDays !== null ? orderInDays : autonomyDays;
    if (refDays !== null && refDays <= criticalDays) {
      status = "crit";
      statusText = refDays <= 0 ? t(hass, config, "st_order_now") : t(hass, config, "st_order_in", { d: refDays });
    } else if (refDays !== null && refDays <= warningDays) {
      status = "warn";
      statusText = t(hass, config, "st_order_in", { d: refDays });
    } else if (bagsLeft === 0) {
      status = "crit";
      statusText = t(hass, config, "st_empty");
    }
  }

  return {
    title,
    presetKey,
    preset,
    unitSingular,
    unitPlural,
    customIcon: typeof config.icon === "string" && config.icon.includes(":") ? config.icon : null,
    bagsLeft,
    palletSize,
    pct,
    daysPerBag,
    bagsPerWeek,
    autonomyDays,
    stockoutMs,
    orderDeadlineMs,
    orderInDays,
    deliveryDelay,
    safetyMargin,
    seasonEndStr,
    daysToSeasonEnd,
    toOrderUnits,
    toOrderText,
    palletPrice,
    spentSeason,
    costPerDay,
    remainingBudget,
    currency,
    status,
    statusText,
    weeklySeries: hist.series,
    fields: {
      bags: bagsField,
      palletSize: palletSizeField,
      delay: delayField,
      price: priceField,
      spent: spentField,
    },
  };
};
