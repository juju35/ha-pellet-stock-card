# Changelog

## 1.0.2 - 2026-12-17

### Fixes

- Fix the mini card `-1` and expand button layout (`flex: none`) so the expand button stays circular.

## 1.0.1 - 2026-12-17

### Fixes

- Omit attributes (`no_attributes: true`) when fetching Home Assistant history for faster queries, and document the Home Assistant 2024.8+ prerequisite in the README.

## 1.0.0 - 2026-12-17

### Features

- First release: the **Pellet Stock Card** (`custom:pellet-stock-card`) and **Pellet Stock Mini Card** (`custom:pellet-stock-mini-card`)
- Illustrated 90 px header with a stylized pallet of bags that empties as stock drops, adapting to day and night themes
- Full stock tracking: burn rate (`d/bag` and `bags/wk`), autonomy, estimated stockout date, order deadline (`stockout - delivery delay - safety margin`), quantity needed until `season_end`, and season budget (`cost/day`, `spent`, `remaining budget`)
- Built-in autonomous analytics: when only `bags_left` (or `take_bag`) and `pallet_size` are provided, the card derives the burn rate, autonomy, stockout date, order deadline, season requirement and weekly consumption chart directly from Home Assistant history
- One-tap **I took a bag** action (with optional inline confirmation and 5-second **Undo**), **Pallet delivered** action (resets or adds stock and records pallet price), and **Quick edit** drawer for `bags_left`, `delivery_delay` and `pallet_price`
- Presets and customization (`preset`, `unit`, `unit_plural`, `icon`) for pellets, water softener salt, firewood, heating oil, kibble, or any bulk stock
- Visual editors for both cards, compact mode, 22 languages, zero external runtime dependencies
