// ---------------------------------------------------------------------------
// Styles (Option A — ha-* family charter: 90px illustrated header, outline buttons, tinted tiles)
// ---------------------------------------------------------------------------

export const STYLE = `
  :host {
    --ps-accent: #c26d1f;
    --ps-ok: var(--success-color, #2e9e5b);
    --ps-warn: var(--warning-color, #d97706);
    --ps-crit: var(--error-color, #dc2626);
    --ps-idle: var(--secondary-text-color, #9e9e9e);
    --ps-tile: var(--secondary-background-color, rgba(127,127,127,.08));
    --ps-track: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    display: block;
    min-width: 0;
  }
  ha-card { overflow: hidden; container-type: inline-size; container-name: ps-card; position: relative; }
  .icon { width: 18px; height: 18px; fill: currentColor; flex: none; }
  button:focus-visible, [role="button"]:focus-visible { outline: 2px solid var(--primary-color, var(--ps-accent)); outline-offset: 2px; }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }

  .ok { --c: var(--ps-ok); }
  .warn { --c: var(--ps-warn); }
  .crit { --c: var(--ps-crit); }
  .no_data { --c: var(--ps-idle); }
  .ink { color: color-mix(in srgb, var(--c) 68%, var(--primary-text-color)); }

  /* Illustrated 90 px header (Option A) */
  .hdr { position: relative; height: 90px; overflow: hidden; color: #2b2118; background: linear-gradient(#f3e2c9, #ddbd94); }
  .hdr.night { color: #fff; background: linear-gradient(#33281e, #2a2119); }
  .hdr .sub { color: #5f4a35; } .hdr.night .sub { color: rgba(255,255,255,.78); }
  .hdr .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(#a08d76, #a08d76) 0 0 / 100% 1px no-repeat, linear-gradient(#c3b199, #b3a088); }
  .hdr.night .ground { background: linear-gradient(#5b4b3b, #5b4b3b) 0 0 / 100% 1px no-repeat, linear-gradient(#3d3329, #342b22); }
  /* The picture fades in after the text; --k is its scale. */
  .hdr .art-svg { position: absolute; right: 0; bottom: 10px; width: calc(230px * var(--k, 1)); height: calc(80px * var(--k, 1)); overflow: hidden; pointer-events: none;
    -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
  .hdr.has-btn .art-svg { right: 44px; --sf2: 14px; }
  .ps-sign { animation: ps-blink 1.6s ease-in-out infinite; }
  .hdr .head { position: absolute; left: 14px; top: 10px; right: 128px; display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
  .hdr.has-btn .head { right: 54px; }
  .hdr .head > .badge-icon { margin-top: 4px; }
  .hdr .titles { flex: 1 1 auto; padding-top: 4px; }
  @container ps-card (max-width: 340px) { .hdr { --k: .75; } }
  @container ps-card (max-width: 280px) {
    .hdr .art-svg { opacity: .35; }
    .hdr .head { right: 14px; }
  }

  .badge-icon {
    width: 40px; height: 40px; border-radius: 50%; flex: none; display: grid; place-items: center;
    background: color-mix(in srgb, var(--c) 18%, var(--card-background-color, #fff));
  }
  .badge-icon .icon { width: 22px; height: 22px; fill: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); }
  .badge-icon ha-icon { --mdc-icon-size: 22px; color: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); }
  .titles { min-width: 0; display: flex; flex-direction: column; }
  .name {
    font-size: 16px; font-weight: 700; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    text-shadow: 0 0 6px var(--ps-halo, rgba(255,255,255,.75));
  }
  .sub {
    font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    text-shadow: 0 0 6px var(--ps-halo, rgba(255,255,255,.75));
  }

  /* Status pill with auto-placement (beside title -> wrapped under subtitle -> dot only) */
  .pill {
    flex: none; margin-left: auto; display: inline-flex; align-items: center; gap: 6px;
    padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; line-height: 16px;
    background: color-mix(in srgb, var(--c) 15%, var(--card-background-color, #fff));
    border: 1px solid color-mix(in srgb, var(--c) 28%, transparent); white-space: nowrap;
  }
  .pill .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
  .crit .pill .dot { animation: ps-blink 1.6s ease-in-out infinite; }
  .trow { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
  .trow > .name { flex: 0 1 auto; min-width: 0; }
  .trow > .pill { margin-top: -2px; }
  .pill .ink { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  [data-wrap] .trow { display: contents; }
  [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; box-sizing: border-box; margin: 3px 0 0; }
  [data-dot] .pill .ink { display: none; }
  [data-dot] .pill { padding: 4px 6px; }
  @container ps-card (max-width: 200px) {
    .pill .ink { display: none; }
    .pill { padding: 4px 6px; }
  }

  .rbtn {
    position: absolute; top: 8px; right: 10px; width: 34px; height: 34px; border-radius: 50%;
    border: 1px solid var(--divider-color, rgba(127,127,127,.3));
    background: color-mix(in srgb, var(--card-background-color, #fff) 72%, transparent);
    color: var(--secondary-text-color); display: grid; place-items: center; cursor: pointer; padding: 0;
  }
  .rbtn .icon { width: 17px; height: 17px; }
  .rbtn:hover { color: var(--primary-text-color); }

  /* Animations */
  .ps-top { animation: ps-pop .35s ease-out; }
  @keyframes ps-pop { 0% { transform: translateY(-4px); opacity: .5; } 100% { transform: translateY(0); opacity: 1; } }
  @keyframes ps-blink { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }

  /* Full card body */
  .body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  @container ps-card (max-width: 300px) { .grid { grid-template-columns: 1fr; } }

  .tile { padding: 10px 12px; border-radius: 10px; background: var(--ps-tile); min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .tile.hl { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 45%, transparent); }
  .tile .lbl { font-size: 11px; font-weight: 600; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile.hl .lbl { color: var(--ink, color-mix(in srgb, var(--c) 72%, var(--primary-text-color))); }
  .tile .val { font-size: 18px; font-weight: 700; line-height: 22px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile .note { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  /* Season weekly chart */
  .chart { padding: 10px 12px; border-radius: 10px; background: var(--ps-tile); }
  .chart-head { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; font-weight: 600; color: var(--secondary-text-color); margin-bottom: 6px; }
  .chart-head strong { color: var(--primary-text-color); }
  .bars { display: flex; align-items: flex-end; gap: 4px; height: 42px; }
  .bar-col { flex: 1; height: 100%; display: flex; align-items: flex-end; min-width: 0; }
  .bar-fill { width: 100%; border-radius: 3px 3px 1px 1px; background: color-mix(in srgb, var(--ps-accent) 44%, var(--ps-track)); transition: height .2s ease; }
  .bar-col.cur .bar-fill { background: var(--ps-accent); }
  .chart-ax { display: flex; justify-content: space-between; font-size: 10px; color: var(--secondary-text-color); margin-top: 4px; }
  .chart-empty { font-size: 12px; color: var(--secondary-text-color); text-align: center; padding: 10px 0; }

  /* Actions (ha-* charter: outline pill buttons, never solid fill) */
  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .btn {
    font: inherit; font-size: 13px; font-weight: 600; line-height: 16px; padding: 7px 14px; border-radius: 18px; cursor: pointer;
    box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent);
    background: transparent; color: var(--primary-text-color); transition: background .15s ease, border-color .15s ease;
  }
  .btn .icon { width: 16px; height: 16px; }
  .btn:hover { background: color-mix(in srgb, var(--ps-accent) 10%, transparent); border-color: color-mix(in srgb, var(--ps-accent) 48%, transparent); }
  .btn.primary {
    flex: 1 1 140px;
    border-color: color-mix(in srgb, var(--ps-accent) 62%, transparent);
    background: color-mix(in srgb, var(--ps-accent) 8%, transparent);
    color: color-mix(in srgb, var(--ps-accent) 65%, var(--primary-text-color));
  }
  .btn.primary:hover { background: color-mix(in srgb, var(--ps-accent) 16%, transparent); border-color: var(--ps-accent); }
  .btn.icon-only { padding: 7px 10px; }
  .btn.active { border-color: var(--ps-accent); color: color-mix(in srgb, var(--ps-accent) 65%, var(--primary-text-color)); }

  /* Confirm & Undo inline bars */
  .bar-msg {
    display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px;
    border-radius: 10px; font-size: 12px; background: color-mix(in srgb, var(--ps-accent) 10%, var(--ps-tile));
    border: 1px solid color-mix(in srgb, var(--ps-accent) 35%, transparent);
  }
  .bar-msg .btns { display: flex; gap: 6px; flex: none; }
  .btn.sm { padding: 4px 10px; font-size: 12px; }

  /* Quick edit drawer */
  .qedit { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 8px; padding: 10px; border-radius: 10px; background: var(--ps-tile); }
  .qfield { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .qfield .qlbl { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qstep { display: flex; align-items: center; gap: 4px; }
  .qstep .qval { flex: 1; text-align: center; font-size: 13px; font-weight: 700; min-width: 0; }
  .qbtn {
    width: 26px; height: 26px; border-radius: 8px; border: 1px solid var(--divider-color, rgba(127,127,127,.3));
    background: transparent; color: var(--primary-text-color); font: inherit; font-weight: 700; cursor: pointer; display: grid; place-items: center; padding: 0;
  }
  .qbtn:hover { border-color: var(--ps-accent); background: color-mix(in srgb, var(--ps-accent) 10%, transparent); }

  /* Mini card (2 lines + ring gauge + quick take + zoom) */
  .mini-row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; min-width: 0; }
  .ring-wrap { position: relative; width: 40px; height: 40px; flex: none; display: grid; place-items: center; }
  .ring-svg { transform: rotate(-90deg); display: block; }
  .ring-track { fill: none; stroke: var(--ps-track); stroke-width: 4; }
  .ring-val { fill: none; stroke: var(--c); stroke-width: 4; stroke-linecap: round; transition: stroke-dasharray .3s ease; }
  .ring-pct { position: absolute; font-size: 10px; font-weight: 700; }
  .mini-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .mini-top { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .mini-name { font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mini-sub { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mini-acts { display: flex; align-items: center; gap: 6px; flex: none; }
  .mini-acts .btn.primary { flex: none; }
  .mini-acts .rbtn { position: static; width: 32px; height: 32px; flex: none; }
  .mini-extra { padding: 0 12px 10px; }

  /* Zoom overlay when mini card expands */
  .stack { display: grid; grid-template-rows: minmax(0, 1fr); }
  .stack > * { grid-area: 1 / 1; min-width: 0; }
  .veil { position: relative; background: color-mix(in srgb, var(--card-background-color, #fff) 55%, transparent); z-index: 2; }
  .popup { position: relative; align-self: start; z-index: 3; background: var(--card-background-color, #fff); border-radius: 12px; box-shadow: 0 8px 28px rgba(0,0,0,.18); overflow: hidden; }
`;
