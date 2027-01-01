// ---------------------------------------------------------------------------
// Visual editors (ha-form)
// ---------------------------------------------------------------------------
import { LANGUAGES, PRESETS } from "./core.js";
import { lang, t } from "./helpers.js";

const STOCK_ENTITIES = { domain: ["input_number", "sensor"] };
const BUTTON_ENTITIES = { domain: ["input_button", "button", "script"] };

export class PelletStockEditorBase extends HTMLElement {
  static defaults() {
    return {
      preset: "pellets",
      season_end: "04-25",
      illustration_theme: "auto",
      animations: true,
      language: "",
      show_chart: true,
      show_budget: true,
      confirm_take: false,
      confirm_delivery: true,
      compact: false,
    };
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _tr(k) {
    return t(this._hass, this._config, k);
  }

  _flatten(config) {
    const { thresholds, ...rest } = config;
    return {
      ...this.constructor.defaults(),
      ...rest,
      warning_days: thresholds?.warning_days ?? 21,
      critical_days: thresholds?.critical_days ?? 10,
    };
  }

  _unflatten(raw) {
    const defaults = this.constructor.defaults();
    const out = { ...raw };
    const warn = out.warning_days;
    const crit = out.critical_days;
    delete out.warning_days;
    delete out.critical_days;

    for (const [k, v] of Object.entries(out)) {
      if (v === "" || v === undefined || v === null || (k in defaults && v === defaults[k])) delete out[k];
    }

    const th = {};
    if (warn !== undefined && warn !== null && warn !== "" && Number(warn) !== 21) th.warning_days = Number(warn);
    if (crit !== undefined && crit !== null && crit !== "" && Number(crit) !== 10) th.critical_days = Number(crit);
    if (Object.keys(th).length) out.thresholds = th;
    return out;
  }

  _schema() {
    const tr = (k) => this._tr(k);
    const presets = Object.keys(PRESETS).map((v) => ({ value: v, label: tr(`preset_${v}`) }));
    return [
      { name: "name", selector: { text: {} } },
      { name: "preset", selector: { select: { mode: "dropdown", options: presets } } },
      { name: "bags_left", selector: { entity: STOCK_ENTITIES } },
      { name: "pallet_size", selector: { entity: STOCK_ENTITIES } },
      { name: "take_bag", selector: { entity: BUTTON_ENTITIES } },
      { name: "new_pallet", selector: { entity: BUTTON_ENTITIES } },
      {
        type: "expandable",
        name: "",
        flatten: true,
        title: tr("ed_sensors"),
        icon: "mdi:chart-line",
        schema: [
          { name: "rate", selector: { entity: { domain: "sensor" } } },
          { name: "autonomy", selector: { entity: { domain: "sensor" } } },
          { name: "stockout_date", selector: { entity: { domain: "sensor" } } },
          { name: "order_deadline", selector: { entity: { domain: "sensor" } } },
          { name: "to_order", selector: { entity: { domain: "sensor" } } },
        ],
      },
      {
        type: "expandable",
        name: "",
        flatten: true,
        title: tr("ed_budget"),
        icon: "mdi:currency-eur",
        schema: [
          { name: "season_end", selector: { text: {} } },
          { name: "delivery_delay", selector: { entity: STOCK_ENTITIES } },
          { name: "pallet_price", selector: { entity: STOCK_ENTITIES } },
          { name: "spent_season", selector: { entity: STOCK_ENTITIES } },
          {
            type: "grid",
            name: "",
            schema: [
              { name: "warning_days", selector: { number: { min: 1, max: 180, mode: "box" } } },
              { name: "critical_days", selector: { number: { min: 0, max: 180, mode: "box" } } },
            ],
          },
        ],
      },
      {
        type: "expandable",
        name: "",
        flatten: true,
        title: tr("ed_appearance"),
        icon: "mdi:palette",
        schema: [
          {
            type: "grid",
            name: "",
            schema: [
              { name: "unit", selector: { text: {} } },
              { name: "icon", selector: { icon: {} } },
            ],
          },
          ...this._extraAppearance(tr),
          { name: "illustration_theme", selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((v) => ({ value: v, label: tr(`theme_${v}`) })) } } },
          { name: "animations", selector: { boolean: {} } },
          {
            name: "language",
            selector: { select: { mode: "dropdown", options: [{ value: "", label: tr("lang_auto") }, ...LANGUAGES.map(([value, label]) => ({ value, label }))] } },
          },
        ],
      },
    ];
  }

  _extraAppearance() {
    return [
      {
        type: "grid",
        name: "",
        schema: ["show_chart", "show_budget", "compact", "confirm_take", "confirm_delivery"].map((name) => ({ name, selector: { boolean: {} } })),
      },
    ];
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const config = this._unflatten(ev.detail.value || {});
        this._config = config;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    if (this._dataFor !== this._config) {
      this._dataFor = this._config;
      this._form.data = this._flatten(this._config);
    }
    const schema = this._schema();
    const key = JSON.stringify([lang(this._hass, this._config), schema, this._tr("bags_left")]);
    if (this._schemaKey !== key) {
      this._schemaKey = key;
      this._form.computeLabel = (s) => this._tr(`ed_${s.name}`) !== `ed_${s.name}` ? this._tr(`ed_${s.name}`) : this._tr(s.name);
      this._form.computeHelper = (s) => {
        const hk = `ed_${s.name}_helper`;
        const v = this._tr(hk);
        return v !== hk ? v : undefined;
      };
      this._form.schema = schema;
    }
  }
}

export class PelletStockCardEditor extends PelletStockEditorBase {}

export class PelletStockMiniCardEditor extends PelletStockEditorBase {
  static defaults() {
    return { ...PelletStockEditorBase.defaults(), zoom: true };
  }

  _extraAppearance() {
    return [
      {
        type: "grid",
        name: "",
        schema: ["zoom", "show_chart", "show_budget", "confirm_take", "confirm_delivery"].map((name) => ({ name, selector: { boolean: {} } })),
      },
    ];
  }
}
