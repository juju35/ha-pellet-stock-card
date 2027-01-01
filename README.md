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

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-pellet-stock-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Lovelace cards for Home Assistant to track **pellet and bulk stock**: a stylized pallet that empties bag by bag, burn rate, autonomy, estimated stockout and order deadlines, quantity needed to finish the season, season budget, weekly consumption chart, and one-tap bag intake with 5-second undo.

The cards work both with your own template sensors **and standalone** — give them only an `input_number` (or `input_button`) and a pallet size, and they derive the burn rate, autonomy, order deadline, season requirement and weekly consumption chart directly from Home Assistant history. They also generalize to **water softener salt**, **firewood**, **heating oil**, **kibble**, or any custom unit.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pellet-stock-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Pellet Stock](#pellet-stock) | `custom:pellet-stock-card` | Illustrated pallet header, burn rate, autonomy, order deadline, season requirement, budget, weekly chart and one-tap actions. |
| [Pellet Stock mini](#pellet-stock-mini) | `custom:pellet-stock-mini-card` | Two lines with a circular stock ring, `-1` quick action and a zoom button to open the full card in place. |

| Pellet Stock Card | Pellet Stock Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-warn.png" alt="pellet stock card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card.png" alt="pellet stock mini card" width="380"><br><img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card-zoom.png" alt="pellet stock mini card expanded" width="400"> |

## Features

- Two cards: **Pellet Stock** (`custom:pellet-stock-card`) and **Pellet Stock mini** (`custom:pellet-stock-mini-card`), the mini card opening the full card in place
- **Illustrated 90 px header**: a wooden shed by a fir forest with a pallet of stacked bags (or firewood logs, a heating oil tank or a kibble bin depending on the `preset`) that empties proportionally to `bags_left / pallet_size`, and a red sign when the stock is critical; the scene follows Home Assistant's light and dark themes (`illustration_theme` forces day or night)
- **Burn rate, autonomy and deadlines**: days per bag and bags per week, autonomy in days, estimated stockout date and order deadline (`stockout - delivery delay - safety margin`), highlighted in amber (`warning_days`, 21 d by default) or red (`critical_days`, 10 d by default) when approaching
- **Season planning and budget**: quantity to order to reach `season_end` (`1 pallet + 4 bags`), daily cost (`cost/day`), spent this season and estimated remaining budget
- **Weekly consumption chart**: 12-week bar chart of consumption over the season
- **Autonomous history mode**: leave `rate`, `autonomy`, `stockout_date`, `order_deadline` and `to_order` unset — the cards calculate everything from `bags_left` (or `take_bag`) history via Home Assistant
- **One-tap actions**:
  - **I took a bag**: triggers `take_bag` or decrements `bags_left` (`input_number`) directly, with optional inline confirmation (`confirm_take`) and a 5-second **Undo** bar
  - **Pallet delivered**: triggers `new_pallet` or resets/adds a full pallet on `bags_left` and records `pallet_price` into `spent_season`
  - **Quick edit**: expandable step controls for `bags_left`, `delivery_delay` and `pallet_price`
- **Multi-stock presets**: `pellets` (default), `salt`, `wood`, `oil`, `kibble`, or any custom `unit` / `icon`
- Visual editor for both cards, compact mode, light and dark themes, 22 languages (see [Translations](#translations)), single bundle with no external dependency

## Supported integrations

The cards read standard Home Assistant entities and helpers:

| Integration | What the cards use |
|---|---|
| [Input number](https://www.home-assistant.io/integrations/input_number/) (built in) | Remaining stock (`bags_left`), `pallet_size`, `delivery_delay`, `pallet_price` and `spent_season` — read and updated directly by quick edits, bag intake, undo and pallet delivery |
| [Input button](https://www.home-assistant.io/integrations/input_button/) / [Button](https://www.home-assistant.io/integrations/button/) / [Script](https://www.home-assistant.io/integrations/script/) (built in) | Optional `take_bag` and `new_pallet` helpers triggered on tap instead of modifying `input_number` directly |
| [Sensor](https://www.home-assistant.io/integrations/sensor/) / [Template](https://www.home-assistant.io/integrations/template/) (built in) | Optional pre-computed `rate` (`d/bag` or `bags/week`), `autonomy`, `stockout_date`, `order_deadline` and `to_order` sensors |
| [History](https://www.home-assistant.io/integrations/history/) / [Recorder](https://www.home-assistant.io/integrations/recorder/) (built in) | Historical state changes of `bags_left` (or `take_bag`) to derive burn rate and the 12-week consumption chart automatically |

## Prerequisites

Home Assistant 2024.8 or later, and an `input_number` or `sensor` entity for the remaining stock (plus the built-in [Recorder](https://www.home-assistant.io/integrations/recorder/) / [History](https://www.home-assistant.io/integrations/history/) integration for autonomous rate calculation and the weekly chart).

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pellet-stock-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-pellet-stock-card` — Type: **Dashboard**
3. Open **Pellet Stock Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers `/local/community/ha-pellet-stock-card/pellet-stock-card.js` for you.

### Manual

1. Download `pellet-stock-card.js` and the `pellet-stock-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-pellet-stock-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/pellet-stock-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option except `thresholds` (YAML only) is available in the visual editor. The mini card exposes the same options because its zoom view opens the full card.

```yaml
# Minimal (autonomous mode: burn rate, deadlines and chart derived from history)
type: custom:pellet-stock-card
name: Pellets
bags_left: input_number.pellets_bags_left
pallet_size: 66
season_end: "04-25"
```

```yaml
# Full example (with helpers and template sensors)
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

```yaml
# Generalised to another stock (water softener salt)
type: custom:pellet-stock-card
name: Softener salt
preset: salt
bags_left: input_number.salt_bags_left
pallet_size: 40
season_end: "12-31"
```

### Pellet Stock

| Option | Default | Description |
|---|---|---|
| `name` | Preset name | Both: card title |
| `preset` | `pellets` | Both: `pellets`, `salt`, `wood`, `oil` or `kibble` (default icon, unit and illustration) |
| `bags_left` | — | Both: `input_number` or `sensor` for remaining units |
| `pallet_size` | `66` | Both: number or entity for one full pallet / batch |
| `take_bag` | — | Both: optional `input_button` / `button` / `script`; if omitted, decrements `bags_left` directly |
| `new_pallet` | — | Both: optional `input_button` / `button` / `script`; if omitted, updates `bags_left` and `spent_season` directly |
| `delivery_mode` | `reset` | Both: `reset` (sets `bags_left` to `pallet_size`) or `add` (adds `pallet_size`) when `new_pallet` is omitted |
| `rate` | Auto | Both: burn rate sensor (`d/bag` or `bags/week`); computed from history if omitted |
| `autonomy` | Auto | Both: remaining days sensor; computed if omitted |
| `stockout_date` | Auto | Both: estimated stockout date sensor; computed if omitted |
| `order_deadline` | Auto | Both: order deadline date sensor; computed from `stockout_date - delivery_delay - safety_margin` if omitted |
| `to_order` | Auto | Both: quantity to order sensor; computed to reach `season_end` if omitted |
| `season_start` | `"10-01"` | Both: season start (`MM-DD`) |
| `season_end` | `"04-25"` | Both: season end (`MM-DD`) |
| `delivery_delay` | `7` | Both: delivery delay in days (number or entity) |
| `safety_margin` | `3` | Both: safety margin in days before stockout |
| `pallet_price` | — | Both: price of one pallet / batch (number or entity) |
| `spent_season` | — | Both: amount spent this season (number or entity) |
| `currency` | Home Assistant's | Both: currency symbol or ISO code |
| `thresholds` | `21` / `10` | Both, YAML only: `{ warning_days: 21, critical_days: 10 }` compared against days until order deadline |
| `unit` / `unit_plural` | From preset | Both: custom singular and plural unit labels |
| `icon` | From preset | Both: custom MDI icon (e.g. `mdi:fire`) |
| `confirm_take` | `false` | Both: ask for inline confirmation before recording a bag taken |
| `confirm_delivery` | `true` | Both: ask for inline confirmation before recording a pallet delivery |
| `show_chart` | `true` | Both: show the 12-week consumption bar chart |
| `show_budget` | `true` | Both: show the season budget tile when `pallet_price` or `spent_season` is set |
| `compact` | `false` | Full card: hide the weekly chart for a shorter card |
| `illustration_theme` | `auto` | Both: `auto` (follow Home Assistant's theme), `day` or `night` |
| `animations` | `true` | Both: the animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `language` | Home Assistant's | Both: override the card language (22 languages) |

### Pellet Stock mini

`custom:pellet-stock-mini-card` accepts all options above plus:

| Option | Default | Description |
|---|---|---|
| `zoom` | `true` | Show the expand button in the top right to open the full card in place |

## Screenshots

### Animations

| State | Light | Dark |
|---|---|---|
| Critical threshold — pulsing status dot | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/crit-pulse.gif" alt="critical threshold animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/crit-pulse-dark.gif" alt="critical threshold animation, dark" width="400"> |

### Pellet Stock

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card.png" alt="pellet stock card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-dark.png" alt="pellet stock card, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-warn.png" alt="pellet stock card warning" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-warn-dark.png" alt="pellet stock card warning, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-crit.png" alt="pellet stock card critical" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-crit-dark.png" alt="pellet stock card critical, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-salt-light.png" alt="softener salt card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-salt.png" alt="softener salt card, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-narrow.png" alt="narrow card" width="240"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/card-narrow-dark.png" alt="narrow card, dark" width="240"> |

### Pellet Stock mini

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card.png" alt="mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card-dark.png" alt="mini card, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card-zoom.png" alt="mini card expanded" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pellet-stock-card/main/screenshots/mini-card-zoom-dark.png" alt="mini card expanded, dark" width="400"> |

## How it works

- **Burn rate**: read from `rate` (`d/bag` or converted automatically from `bags/week` / `bags/day`), or derived autonomously from the last 30 days of `bags_left` decreases (ignoring pallet refills) or `take_bag` button events via `history/history_during_period` (cached 5 minutes and invalidated on stock changes).
- **Deadlines & season order**: `autonomy = bags_left * rate`, `stockout_date = today + autonomy`, `order_deadline = stockout_date - (delivery_delay + safety_margin)`. Quantity to order to finish the season is `max(0, ceil(days_until_season_end / rate) - bags_left)`, formatted in full pallets plus remaining bags.
- **Actions & undo**: when `take_bag` or `new_pallet` is configured, the card invokes that helper (`input_button.press`, `button.press` or `script.turn_on`); otherwise it updates writable `input_number` entities directly (`input_number.set_value`). Any direct change starts a 5-second undo bar restoring the exact previous stock (and spent total).

## Development

```bash
npm install
npm run build        # bundles src/ into dist/pellet-stock-card.js (+ one translation file per language)
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (node --test)
npm run screenshots  # renders the cards (and GIF animations, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs it from. The screenshots are rendered by the **Screenshots** workflow on pull requests and committed to the pull request's branch as `juju35-screenshots[bot]`: do not edit or commit them by hand.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`, with `npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-pellet-stock-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `pellet-stock-card.js` and its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings: the full locale when translated (`sr-Latn`), otherwise its base language (`fr-FR` → `fr`, `pt-BR` → `pt`, European Portuguese), otherwise English. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European; also used for `pt-BR`) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

To force a specific language:

```yaml
type: custom:pellet-stock-card
bags_left: input_number.pellets_bags_left
language: fr
```

Contributions for additional languages are welcome!

## Credits

Icons from [Material Design Icons](https://pictogrammers.com/library/mdi/).

## License

[MIT](https://github.com/juju35/ha-pellet-stock-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
