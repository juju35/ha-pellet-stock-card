# ha-pellet-stock-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-pellet-stock-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-pellet-stock-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-pellet-stock-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-pellet-stock-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-pellet-stock-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-pellet-stock-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-pellet-stock-card)](https://github.com/juju35/ha-pellet-stock-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-pellet-stock-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/images/icon.svg" alt="Pellet Stock Card" width="120"></p>

Lovelace cards for Home Assistant to track **pellet and bulk stock**: a stylized pallet that empties bag by bag, burn rate, autonomy, estimated stockout and order deadlines, quantity needed to finish the season, season budget, weekly consumption chart, and one-tap bag intake with 5-second undo.

Works both with your own template sensors **and completely standalone** — give it just an `input_number` (or `input_button`) and a pallet size, and the card derives the burn rate, autonomy, order deadline, season requirement and weekly chart directly from Home Assistant history. Also generalizes to **water softener salt**, **firewood**, **heating oil**, **kibble**, or any custom unit.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pellet-stock-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Pellet Stock](#pellet-stock) | `custom:pellet-stock-card` | Illustrated pallet header, burn rate, autonomy, order deadline, season requirement, budget, weekly chart, and one-tap actions. |
| [Pellet Stock mini](#pellet-stock-mini) | `custom:pellet-stock-mini-card` | Two-line summary with a circular stock ring, `-1` quick button, and a zoom button to open the full card in place. |

| Full card | Mini card & zoom |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-warn.png" alt="pellet stock card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card.png" alt="pellet stock mini card" width="380"><br><img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card-zoom.png" alt="pellet stock mini card expanded" width="400"> |

## Features

- **Illustrated 90 px header**: a stylized pallet with stacked bags (or firewood logs, tank, or storage bin depending on the `preset`) that empties proportionally to `bags_left / pallet_size`, adapting to light and dark themes
- **Burn rate, autonomy & deadlines**: days per bag and bags per week, autonomy in days, estimated stockout date, and order deadline (`stockout - delivery delay - safety margin`) highlighted when approaching (`warning_days` / `critical_days`)
- **Season planning**: quantity to order to reach `season_end` (e.g. `1 pallet + 4 bags`), plus season budget (`cost/day`, `spent`, `remaining budget`)
- **Weekly consumption chart**: 12-week bar chart of consumption over the season
- **Autonomous history mode**: leave `rate`, `autonomy`, `stockout_date`, `order_deadline`, and `to_order` unset — the card calculates everything from `bags_left` (or `take_bag`) history via Home Assistant
- **One-tap actions**:
  - **I took a bag**: triggers `take_bag` or decrements `bags_left` (`input_number`) directly, with optional inline confirmation (`confirm_take`) and a 5-second **Undo** bar
  - **Pallet delivered**: triggers `new_pallet` or resets/adds a full pallet on `bags_left` and records `pallet_price` into `spent_season`
  - **Quick edit**: expandable step controls for `bags_left`, `delivery_delay`, and `pallet_price`
- **Multi-stock presets**: `pellets` (default), `salt`, `wood`, `oil`, `kibble`, or any custom `unit` / `icon`
- Visual editor for both cards, compact mode, 22 languages, zero external runtime dependencies

## Supported integrations

The cards work with standard Home Assistant helpers (`input_number`, `input_button`, `button`, `script`, `sensor`) and the built-in [History](https://www.home-assistant.io/integrations/history/) integration.

## Prerequisites

Home Assistant 2024.8 or later, and an `input_number` or `sensor` entity for the remaining stock (plus the [History](https://www.home-assistant.io/integrations/history/) / [Recorder](https://www.home-assistant.io/integrations/recorder/) integration for autonomous burn-rate calculation and the weekly chart).

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pellet-stock-card&category=plugin)

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-pellet-stock-card` — Type: **Dashboard**
3. Open **Pellet Stock Card** and click **Install**
4. Clear your browser cache and refresh

### Manual

1. Download `pellet-stock-card.js` and the `pellet-stock-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-pellet-stock-card/releases/latest)
2. Copy them all to `/config/www/`
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/pellet-stock-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Minimal (autonomous mode)

```yaml
type: custom:pellet-stock-card
name: Pellets
bags_left: input_number.pellets_bags_left
pallet_size: 66
season_end: "04-25"
```

### Full example (with helpers & template sensors)

```yaml
type: custom:pellet-stock-card
name: Pellets
bags_left: input_number.pellets_bags_left
pallet_size: input_number.pellets_pallet_size
take_bag: input_button.pellets_take_bag
new_pallet: input_button.pellets_new_pallet
rate: sensor.pellets_rate
autonomy: sensor.pellets_autonomy
stockout_date: sensor.pellets_stockout_date
order_deadline: sensor.pellets_order_deadline
to_order: sensor.pellets_to_order
season_end: "04-25"
delivery_delay: input_number.pellets_delivery_delay
pallet_price: input_number.pellets_pallet_price
spent_season: input_number.pellets_spent_season
thresholds:
  warning_days: 21
  critical_days: 10
```

### Pellet Stock

| Option | Default | Description |
|---|---|---|
| `name` | Preset name | Card title |
| `preset` | `pellets` | `pellets`, `salt`, `wood`, `oil`, or `kibble` |
| `bags_left` | — | `input_number` or `sensor` for remaining units |
| `pallet_size` | `66` | Number or entity for one full pallet / batch |
| `take_bag` | — | Optional `input_button` / `button` / `script`; if omitted, decrements `bags_left` directly |
| `new_pallet` | — | Optional `input_button` / `button` / `script`; if omitted, updates `bags_left` and `spent_season` directly |
| `delivery_mode` | `reset` | `reset` (sets `bags_left` to `pallet_size`) or `add` (adds `pallet_size`) when `new_pallet` is omitted |
| `rate` | Auto | Burn rate sensor (`d/bag` or `bags/week`); computed from history if omitted |
| `autonomy` | Auto | Remaining days sensor; computed if omitted |
| `stockout_date` | Auto | Estimated stockout date sensor; computed if omitted |
| `order_deadline` | Auto | Order deadline date sensor; computed from `stockout_date - delivery_delay - safety_margin` if omitted |
| `to_order` | Auto | Quantity to order sensor; computed to reach `season_end` if omitted |
| `season_start` | `"10-01"` | Season start (`MM-DD`) |
| `season_end` | `"04-25"` | Season end (`MM-DD`) |
| `delivery_delay` | `7` | Delivery delay in days (number or entity) |
| `safety_margin` | `3` | Safety margin in days before stockout |
| `pallet_price` | — | Price of one pallet / batch (number or entity) |
| `spent_season` | — | Amount spent this season (number or entity) |
| `currency` | HA currency | Currency symbol or ISO code |
| `thresholds` | `21` / `10` | YAML object with `warning_days` and `critical_days` |
| `unit` / `unit_plural` | From preset | Custom singular / plural unit labels |
| `icon` | From preset | Custom MDI icon (e.g. `mdi:fire`) |
| `confirm_take` | `false` | Ask for inline confirmation before recording a bag taken |
| `confirm_delivery` | `true` | Ask for inline confirmation before recording a pallet delivery |
| `show_chart` | `true` | Show the 12-week consumption bar chart |
| `show_budget` | `true` | Show the season budget tile when price/spent is set |
| `compact` | `false` | Hide the chart for a shorter card |
| `illustration_theme` | `auto` | `auto`, `day`, or `night` |
| `language` | Auto | Override Home Assistant's language (22 languages) |

### Pellet Stock mini

`custom:pellet-stock-mini-card` accepts all options above plus:

| Option | Default | Description |
|---|---|---|
| `zoom` | `true` | Show the expand button to open the full card in place |

## Screenshots

| Animation | Light | Dark |
|---|---|---|
| Critical threshold pulse | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/crit-pulse.gif" alt="critical threshold animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/crit-pulse-dark.gif" alt="critical threshold animation, dark" width="400"> |

| Full card | Light | Dark |
|---|---|---|
| Comfortable stock | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card.png" alt="pellet stock card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-dark.png" alt="pellet stock card, dark" width="400"> |
| Warning state | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-warn.png" alt="pellet stock card warning" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-warn-dark.png" alt="pellet stock card warning, dark" width="400"> |
| Critical state | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-crit.png" alt="pellet stock card critical" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-crit-dark.png" alt="pellet stock card critical, dark" width="400"> |
| Softener salt preset | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-salt-light.png" alt="softener salt card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-salt.png" alt="softener salt card, dark" width="400"> |
| Narrow layout | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-narrow.png" alt="narrow card" width="240"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-narrow-dark.png" alt="narrow card, dark" width="240"> |

| Mini card | Light | Dark |
|---|---|---|
| Compact summary | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card.png" alt="mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card-dark.png" alt="mini card, dark" width="380"> |
| Expanded in place | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card-zoom.png" alt="mini card expanded" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card-zoom-dark.png" alt="mini card expanded, dark" width="400"> |

## Translations

English is bundled; 21 additional languages (`fr`, `de`, `es`, `it`, `nl`, `pt`, `pl`, `sr`, `sr-Latn`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv`, `el`) are loaded on demand.
