// ---------------------------------------------------------------------------
// Cards: PelletStockCard and PelletStockMiniCard
// ---------------------------------------------------------------------------
import { fitScene, ringGaugeSvg, stockArtSvg } from "./artwork.js";
import { ICONS, psPlacePill } from "./core.js";
import { clamp, domainOf, esc, fmtCurrency, fmtDateShort, fmtNum, intlLocale, lang, svgIcon, t } from "./helpers.js";
import { rcMorph } from "./in-place-redraw.js";
import { computeStockModel, isEntityId, WEEK_MS } from "./stock-math.js";
import { STYLE } from "./styles.js";

export const DIALOG_TAGS = new Set(["HA-MORE-INFO-DIALOG", "HA-DIALOG", "DIALOG"]);
export const isOutside = (card, ev) => {
  const path = ev.composedPath();
  return !path.includes(card) && !path.some((n) => DIALOG_TAGS.has(n.tagName));
};

export const watchOutside = (card, handler) => {
  let downOutside = false;
  const outside = (ev) => isOutside(card, ev);
  const onDown = (ev) => {
    downOutside = outside(ev);
  };
  const onUp = (ev) => {
    if (downOutside && outside(ev)) handler(ev);
    downOutside = false;
  };
  const onClick = (ev) => {
    if (ev.detail === 0 && outside(ev)) handler(ev);
  };
  const onKey = (ev) => {
    if (ev.key === "Escape") handler(ev);
  };
  return {
    on() {
      document.addEventListener("pointerdown", onDown, true);
      document.addEventListener("pointerup", onUp, true);
      document.addEventListener("click", onClick, true);
      document.addEventListener("keydown", onKey, true);
    },
    off() {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
    },
  };
};

export const HISTORY_WEEKS = 12;
export const HISTORY_TTL = 5 * 60 * 1000;

export class PelletStockBase extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._outside = watchOutside(this, () => this._onOutside());
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    this._history = { rows: null, fetchedAt: 0, entity: null, stateSig: null, pending: false };
    this._quickOpen = false;
    this._confirm = null;
    this._undo = null;
    this._undoTick = null;
    this._expanded = false;
  }

  setConfig(config) {
    this._config = { ...(config || {}) };
    this._sig = undefined;
    this._history.entity = null;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const sig = this._signature();
    if (sig === this._sig) return;
    this._sig = sig;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    if (this._hass) this._render();
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      const w = entries[entries.length - 1].contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
    document.fonts?.ready?.then(() => this.isConnected && this._fitPill());
  }

  disconnectedCallback() {
    this._outside.off();
    this._clearUndo();
    this._expanded = false;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  _tr(k, vars) {
    return t(this._hass, this._config, k, vars);
  }

  _watchedIds() {
    const c = this._config || {};
    return [c.bags_left, c.pallet_size, c.rate, c.autonomy, c.stockout_date, c.order_deadline, c.to_order, c.delivery_delay, c.pallet_price, c.spent_season, c.take_bag, c.new_pallet].filter(isEntityId);
  }

  _signature() {
    const h = this._hass;
    const c = this._config || {};
    const states = this._watchedIds()
      .map((id) => {
        const s = h?.states?.[id];
        return s ? `${id}=${s.state}:${s.last_updated}` : `${id}=`;
      })
      .join("|");
    return `${lang(h, c)}|${h?.themes?.darkMode ? 1 : 0}|${h?.config?.currency || ""}|${states}`;
  }

  _historyEntity() {
    const c = this._config || {};
    if (isEntityId(c.bags_left)) return c.bags_left.trim();
    if (isEntityId(c.take_bag)) return c.take_bag.trim();
    return null;
  }

  _maybeFetchHistory() {
    const entity = this._historyEntity();
    if (!entity || typeof this._hass?.callWS !== "function") return;
    const stateSig = this._hass?.states?.[entity]?.last_updated || "";
    const stale = Date.now() - this._history.fetchedAt > HISTORY_TTL;
    const changed = this._history.entity !== entity || this._history.stateSig !== stateSig;
    if (this._history.pending || (!stale && !changed && this._history.rows !== null)) return;

    this._history.pending = true;
    const now = Date.now();
    const start = new Date(now - HISTORY_WEEKS * WEEK_MS).toISOString();
    const end = new Date(now).toISOString();
    this._hass
      .callWS({
        type: "history/history_during_period",
        start_time: start,
        end_time: end,
        entity_ids: [entity],
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      })
      .then((res) => {
        this._history = { rows: res?.[entity] || [], fetchedAt: Date.now(), entity, stateSig, pending: false };
        this._render();
      })
      .catch(() => {
        this._history = { rows: this._history.rows || [], fetchedAt: Date.now(), entity, stateSig, pending: false };
      });
  }

  _isDark() {
    const mode = this._config?.illustration_theme || "auto";
    if (mode === "night") return true;
    if (mode === "day") return false;
    return !!this._hass?.themes?.darkMode;
  }

  _fitPill() {
    const heads = this.shadowRoot?.querySelectorAll(".hdr");
    if (!heads) return;
    for (const hdr of heads) {
      const head = hdr.querySelector(".head");
      const row = hdr.querySelector(".trow");
      const ground = hdr.querySelector(".ground");
      if (head && row) psPlacePill(head, row, ground);
    }
    fitScene(this.shadowRoot, ".head :is(.name, .pill, .sub)", 0.5);
  }

  _onOutside() {
    if (this._expanded) {
      this._expanded = false;
      this._outside.off();
      this._render();
    }
  }

  _callService(entityId, extra = {}) {
    if (!this._hass?.callService || !isEntityId(entityId)) return;
    const dom = domainOf(entityId);
    if (dom === "input_button" || dom === "button") {
      this._hass.callService(dom, "press", { entity_id: entityId });
    } else if (dom === "script") {
      this._hass.callService("script", "turn_on", { entity_id: entityId });
    } else if (dom === "input_number") {
      this._hass.callService("input_number", "set_value", { entity_id: entityId, ...extra });
    }
  }

  _setNumber(field, value) {
    if (!field?.writable || !field.entity) return false;
    const min = field.min ?? 0;
    const max = field.max !== null && field.max !== undefined ? field.max : Infinity;
    const clamped = clamp(Math.round(value * 1000) / 1000, min, max);
    this._callService(field.entity, { value: clamped });
    return true;
  }

  _clearUndo() {
    if (this._undoTick) {
      clearInterval(this._undoTick);
      this._undoTick = null;
    }
    this._undo = null;
  }

  _startUndo(label, prevBags, prevSpent = null) {
    this._clearUndo();
    this._undo = { label, prevBags, prevSpent, left: 5 };
    this._undoTick = setInterval(() => {
      if (!this._undo) return this._clearUndo();
      this._undo.left -= 1;
      if (this._undo.left <= 0) this._clearUndo();
      this._render();
    }, 1000);
  }

  _takeBag(force = false) {
    const model = computeStockModel(this._hass, this._config, this._history.rows);
    if (this._config?.confirm_take && !force) {
      this._confirm = "take";
      this._render();
      return;
    }
    this._confirm = null;
    const prevBags = model.fields.bags.writable && model.bagsLeft !== null ? model.bagsLeft : null;
    if (isEntityId(this._config?.take_bag)) {
      this._callService(this._config.take_bag.trim());
    } else if (prevBags !== null) {
      const step = model.fields.bags.step || 1;
      this._setNumber(model.fields.bags, Math.max(0, prevBags - step));
    }
    if (prevBags !== null) {
      const next = Math.max(0, prevBags - (model.fields.bags.step || 1));
      this._startUndo(this._tr("undo_taken", { n: next, unit: next === 1 ? model.unitSingular : model.unitPlural }), prevBags, null);
    }
    this._render();
  }

  _deliverPallet(force = false) {
    const model = computeStockModel(this._hass, this._config, this._history.rows);
    const needConfirm = this._config?.confirm_delivery !== false;
    if (needConfirm && !force) {
      this._confirm = "pallet";
      this._render();
      return;
    }
    this._confirm = null;
    const prevBags = model.fields.bags.writable ? model.bagsLeft : null;
    const prevSpent = model.fields.spent.writable ? model.spentSeason : null;
    let directChanged = false;

    if (isEntityId(this._config?.new_pallet)) {
      this._callService(this._config.new_pallet.trim());
    } else {
      if (model.fields.bags.writable) {
        const target = this._config?.delivery_mode === "add" ? (model.bagsLeft ?? 0) + model.palletSize : model.palletSize;
        directChanged = this._setNumber(model.fields.bags, target) || directChanged;
      }
      if (model.fields.spent.writable && model.palletPrice !== null && model.palletPrice > 0) {
        directChanged = this._setNumber(model.fields.spent, (model.spentSeason ?? 0) + model.palletPrice) || directChanged;
      }
    }

    if (directChanged) {
      this._startUndo(this._tr("undo_pallet"), prevBags, prevSpent);
    }
    this._render();
  }

  _undoLast() {
    if (!this._undo) return;
    const model = computeStockModel(this._hass, this._config, this._history.rows);
    if (this._undo.prevBags !== null && model.fields.bags.writable) {
      this._setNumber(model.fields.bags, this._undo.prevBags);
    }
    if (this._undo.prevSpent !== null && model.fields.spent.writable) {
      this._setNumber(model.fields.spent, this._undo.prevSpent);
    }
    this._clearUndo();
    this._render();
  }

  _stepField(fieldKey, dir) {
    const model = computeStockModel(this._hass, this._config, this._history.rows);
    const field = model.fields[fieldKey];
    if (!field?.writable) return;
    const step = fieldKey === "price" && field.step === 1 ? 5 : field.step || 1;
    const cur = field.value ?? 0;
    this._setNumber(field, cur + dir * step);
  }

  _onClick(ev) {
    const btn = ev.target?.closest?.("[data-act]");
    if (!btn) return;
    const act = btn.getAttribute("data-act");
    if (act === "take") this._takeBag(false);
    else if (act === "take-confirm") this._takeBag(true);
    else if (act === "pallet") this._deliverPallet(false);
    else if (act === "pallet-confirm") this._deliverPallet(true);
    else if (act === "cancel-confirm") {
      this._confirm = null;
      this._render();
    } else if (act === "undo") this._undoLast();
    else if (act === "quick") {
      this._quickOpen = !this._quickOpen;
      this._render();
    } else if (act === "step") {
      this._stepField(btn.getAttribute("data-field"), Number(btn.getAttribute("data-dir") || 0));
    } else if (act === "zoom") {
      this._expanded = true;
      this._outside.on();
      this._render();
    } else if (act === "close") {
      this._expanded = false;
      this._outside.off();
      this._render();
    }
  }

  _badgeIconHtml(model) {
    if (model.customIcon) return `<ha-icon icon="${esc(model.customIcon)}"></ha-icon>`;
    return svgIcon(ICONS[model.preset.icon] || ICONS.flame);
  }

  _renderHeader(model, locale, closeBtn = false) {
    const night = this._isDark();
    const sub =
      model.bagsLeft !== null
        ? `${fmtNum(model.bagsLeft, 0, locale)} / ${fmtNum(model.palletSize, 0, locale)} ${model.unitPlural} · ${model.pct} %`
        : this._tr("st_no_data");

    return `
      <div class="hdr${night ? " night" : ""}${closeBtn ? " has-btn" : ""}">
        ${stockArtSvg(model, night)}
        <div class="ground"></div>
        <div class="head">
          <div class="badge-icon">${this._badgeIconHtml(model)}</div>
          <div class="titles">
            <div class="trow">
              <div class="name">${esc(model.title)}</div>
              <div class="pill" data-rc-keep="data-wrap data-dot">
                <span class="dot"></span>
                <span class="ink">${esc(model.statusText)}</span>
              </div>
            </div>
            <div class="sub">${esc(sub)}</div>
          </div>
        </div>
        ${closeBtn ? `<button class="rbtn" data-act="close" aria-label="${esc(this._tr("close"))}">${svgIcon(ICONS.close)}</button>` : ""}
      </div>
    `;
  }

  _renderChart(model, locale) {
    if (this._config?.compact || this._config?.show_chart === false) return "";
    const series = model.weeklySeries || [];
    const hasData = series.some((s) => s.bags > 0);
    const rateNote = model.bagsPerWeek !== null ? `${fmtNum(model.bagsPerWeek, 1, locale)} ${model.unitPlural} / ${this._tr("week_short")}` : "—";

    if (!hasData) {
      return `
        <div class="chart">
          <div class="chart-head"><span>${esc(this._tr("chart_title"))}</span><strong>${esc(rateNote)}</strong></div>
          <div class="chart-empty">${esc(this._tr("no_history"))}</div>
        </div>
      `;
    }

    const maxVal = Math.max(...series.map((s) => s.bags), 1);
    const bars = series
      .map((s) => {
        const h = s.bags > 0 ? Math.max(10, Math.round((s.bags / maxVal) * 100)) : 4;
        const lbl = `${fmtDateShort(s.startMs, locale)}: ${fmtNum(s.bags, 0, locale)} ${s.bags === 1 ? model.unitSingular : model.unitPlural}`;
        return `<div class="bar-col${s.isCurrent ? " cur" : ""}" title="${esc(lbl)}"><div class="bar-fill" style="height:${h}%"></div></div>`;
      })
      .join("");
    const firstLbl = fmtDateShort(series[0].startMs, locale);
    const midLbl = fmtDateShort(series[Math.floor(series.length / 2)].startMs, locale);
    const lastLbl = this._tr("this_week");

    return `
      <div class="chart">
        <div class="chart-head"><span>${esc(this._tr("chart_title"))}</span><strong>${esc(rateNote)}</strong></div>
        <div class="bars">${bars}</div>
        <div class="chart-ax"><span>${esc(firstLbl)}</span><span>${esc(midLbl)}</span><span>${esc(lastLbl)}</span></div>
      </div>
    `;
  }

  _renderQuickEdit(model, locale) {
    if (!this._quickOpen) return "";
    const fields = [
      { key: "bags", label: this._tr("bags_left"), field: model.fields.bags, val: fmtNum(model.bagsLeft, 0, locale) },
      { key: "delay", label: this._tr("delivery_delay"), field: model.fields.delay, val: `${model.deliveryDelay} ${this._tr("day_short")}` },
      { key: "price", label: this._tr("pallet_price"), field: model.fields.price, val: fmtCurrency(model.palletPrice, model.currency, locale, 0) },
    ].filter((f) => f.field?.writable);

    if (!fields.length) return "";
    return `
      <div class="qedit">
        ${fields
          .map(
            (f) => `
          <div class="qfield">
            <span class="qlbl">${esc(f.label)}</span>
            <div class="qstep">
              <button class="qbtn" data-act="step" data-field="${f.key}" data-dir="-1" aria-label="${esc(this._tr("decrease"))}">−</button>
              <span class="qval">${esc(f.val)}</span>
              <button class="qbtn" data-act="step" data-field="${f.key}" data-dir="1" aria-label="${esc(this._tr("increase"))}">+</button>
            </div>
          </div>
        `,
          )
          .join("")}
      </div>
    `;
  }

  _renderBars(model) {
    let html = "";
    if (this._confirm) {
      const msg = this._confirm === "take" ? this._tr("confirm_take_msg", { unit: model.unitSingular }) : this._tr("confirm_pallet_msg");
      const okAct = this._confirm === "take" ? "take-confirm" : "pallet-confirm";
      html += `
        <div class="bar-msg">
          <span>${esc(msg)}</span>
          <div class="btns">
            <button class="btn sm" data-act="cancel-confirm">${esc(this._tr("cancel"))}</button>
            <button class="btn sm primary" data-act="${okAct}">${esc(this._tr("confirm"))}</button>
          </div>
        </div>
      `;
    }
    if (this._undo) {
      html += `
        <div class="bar-msg">
          <span>${esc(this._undo.label)}</span>
          <div class="btns">
            <button class="btn sm primary" data-act="undo">${svgIcon(ICONS.undo)}${esc(this._tr("undo", { s: this._undo.left }))}</button>
          </div>
        </div>
      `;
    }
    return html;
  }

  _renderTiles(model, locale) {
    const rateVal = model.daysPerBag !== null ? `${fmtNum(model.daysPerBag, 1, locale)} ${this._tr("day_short")}/${model.unitSingular}` : "—";
    const rateNote = model.bagsPerWeek !== null ? `${fmtNum(model.bagsPerWeek, 1, locale)} ${model.unitPlural} / ${this._tr("week_short")}` : this._tr("need_history");

    const autoVal = model.autonomyDays !== null ? `${fmtNum(model.autonomyDays, 0, locale)} ${this._tr("days_unit")}` : "—";
    const autoNote = model.stockoutMs !== null ? this._tr("stockout_on", { date: fmtDateShort(model.stockoutMs, locale) }) : "—";

    const deadlineNote =
      model.orderDeadlineMs !== null
        ? model.orderInDays !== null && model.orderInDays <= 0
          ? this._tr("order_today")
          : this._tr("order_by", { date: fmtDateShort(model.orderDeadlineMs, locale) })
        : "—";
    const hlOrder = model.status === "warn" || model.status === "crit" ? " hl" : "";

    const showBudget = this._config?.show_budget !== false && (model.palletPrice !== null || model.spentSeason !== null);
    const budgetTile = showBudget
      ? `
        <div class="tile">
          <div class="lbl">${esc(this._tr("budget_season"))}</div>
          <div class="val">${esc(model.spentSeason !== null ? fmtCurrency(model.spentSeason, model.currency, locale, 0) : model.costPerDay !== null ? `${fmtCurrency(model.costPerDay, model.currency, locale, 2)}/${this._tr("day_short")}` : "—")}</div>
          <div class="note">${esc(
            [
              model.costPerDay !== null ? `${fmtCurrency(model.costPerDay, model.currency, locale, 2)}/${this._tr("day_short")}` : "",
              model.remainingBudget !== null ? this._tr("budget_left", { v: fmtCurrency(model.remainingBudget, model.currency, locale, 0) }) : "",
            ]
              .filter(Boolean)
              .join(" · ") || "—",
          )}</div>
        </div>
      `
      : "";

    return `
      <div class="grid">
        <div class="tile">
          <div class="lbl">${esc(this._tr("rate"))}</div>
          <div class="val">${esc(rateVal)}</div>
          <div class="note">${esc(rateNote)}</div>
        </div>
        <div class="tile">
          <div class="lbl">${esc(this._tr("autonomy"))}</div>
          <div class="val">${esc(autoVal)}</div>
          <div class="note">${esc(autoNote)}</div>
        </div>
        <div class="tile${hlOrder}">
          <div class="lbl">${esc(this._tr("to_order_title", { date: model.seasonEndStr }))}</div>
          <div class="val">${esc(model.toOrderText)}</div>
          <div class="note">${esc(deadlineNote)}</div>
        </div>
        ${budgetTile}
      </div>
    `;
  }

  _renderActions(model) {
    const canTake = isEntityId(this._config?.take_bag) || model.fields.bags.writable;
    const canPallet = isEntityId(this._config?.new_pallet) || model.fields.bags.writable;
    const hasQuick = [model.fields.bags, model.fields.delay, model.fields.price].some((f) => f?.writable);
    if (!canTake && !canPallet && !hasQuick) return "";

    return `
      <div class="actions">
        ${canTake ? `<button class="btn primary" data-act="take">${svgIcon(ICONS.minus)}${esc(this._tr("take_bag", { unit: model.unitSingular }))}</button>` : ""}
        ${canPallet ? `<button class="btn" data-act="pallet">${svgIcon(ICONS.pallet)}${esc(this._tr("pallet_delivered"))}</button>` : ""}
        ${hasQuick ? `<button class="btn icon-only${this._quickOpen ? " active" : ""}" data-act="quick" aria-label="${esc(this._tr("quick_edit"))}" title="${esc(this._tr("quick_edit"))}">${svgIcon(ICONS.tune)}</button>` : ""}
      </div>
    `;
  }

  _renderFullCard(model, locale, { closeBtn = false } = {}) {
    return `
      <ha-card class="full ${model.status}">
        ${this._renderHeader(model, locale, closeBtn)}
        <div class="body">
          ${this._renderTiles(model, locale)}
          ${this._renderChart(model, locale)}
          ${this._renderActions(model)}
          ${this._renderBars(model)}
          ${this._renderQuickEdit(model, locale)}
        </div>
      </ha-card>
    `;
  }

  _applyHtml(html) {
    rcMorph(this.shadowRoot, `<style>${STYLE}</style>${html}`);
    this._fitPill();
  }

  _render() {
    if (!this._config) return;
    this._maybeFetchHistory();
    const locale = intlLocale(this._hass, this._config);
    const model = computeStockModel(this._hass, this._config, this._history.rows);
    this._applyHtml(this._view(model, locale));
  }
}

export class PelletStockCard extends PelletStockBase {
  static getConfigElement() {
    return document.createElement("pellet-stock-card-editor");
  }

  static getStubConfig(hass) {
    const bags = Object.keys(hass?.states || {}).find((id) => /^input_number\..*(pellet|sac|bag|stock)/.test(id));
    return {
      name: "Pellets",
      ...(bags ? { bags_left: bags } : {}),
      pallet_size: 66,
      season_end: "04-25",
    };
  }

  _view(model, locale) {
    return this._renderFullCard(model, locale);
  }
}

export class PelletStockMiniCard extends PelletStockBase {
  static getConfigElement() {
    return document.createElement("pellet-stock-mini-card-editor");
  }

  static getStubConfig(hass) {
    return PelletStockCard.getStubConfig(hass);
  }

  _view(model, locale) {
    const pctText = model.pct !== null ? `${model.pct}%` : "—";
    const bagsBadge =
      model.bagsLeft !== null
        ? `${fmtNum(model.bagsLeft, 0, locale)} ${model.bagsLeft === 1 ? model.unitSingular : model.unitPlural}${model.autonomyDays !== null ? ` · ${fmtNum(model.autonomyDays, 0, locale)} ${this._tr("day_short")}` : ""}`
        : model.statusText;
    const subParts = [];
    if (model.orderDeadlineMs !== null) {
      subParts.push(model.orderInDays !== null && model.orderInDays <= 0 ? this._tr("order_today") : this._tr("order_by", { date: fmtDateShort(model.orderDeadlineMs, locale) }));
    }
    if (model.toOrderText && model.toOrderText !== "—") subParts.push(model.toOrderText);
    const canTake = isEntityId(this._config?.take_bag) || model.fields.bags.writable;
    const showZoom = this._config?.zoom !== false;

    const miniCard = `
      <ha-card class="mini ${model.status}">
        <div class="mini-row">
          <div class="ring-wrap">
            ${ringGaugeSvg(model.pct)}
            <span class="ring-pct">${esc(pctText)}</span>
          </div>
          <div class="mini-info">
            <div class="mini-top">
              <span class="mini-name">${esc(model.title)}</span>
              <span class="pill"><span class="dot"></span><span class="ink">${esc(bagsBadge)}</span></span>
            </div>
            <div class="mini-sub">${esc(subParts.join(" · ") || model.statusText)}</div>
          </div>
          <div class="mini-acts">
            ${canTake ? `<button class="btn sm primary" data-act="take" aria-label="${esc(this._tr("take_bag", { unit: model.unitSingular }))}">−1</button>` : ""}
            ${showZoom ? `<button class="rbtn" data-act="zoom" data-zoom aria-label="${esc(this._tr("expand"))}">${svgIcon(ICONS.expand)}</button>` : ""}
          </div>
        </div>
        ${this._confirm === "take" || this._undo ? `<div class="mini-extra">${this._renderBars(model)}</div>` : ""}
      </ha-card>
    `;

    if (!this._expanded) return miniCard;
    return `
      <div class="stack">
        ${miniCard}
        <div class="veil" data-act="close"></div>
        <div class="popup">${this._renderFullCard(model, locale, { closeBtn: true })}</div>
      </div>
    `;
  }
}
