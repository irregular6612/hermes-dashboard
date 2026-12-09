/* The page's stylesheet, generated once from the original design mock-up; edit freely. The plugin's edits are
   marked in DESIGN notes (for example, height follows the route container). */
export const DESIGN_CSS = `
/* ════════════════════════════════════════════════════════════════════════
   Hermes Dashboard: design mockup, second pass (calm). One file, no network.
   Every class is prefixed hd- and scoped under .hd, as the plugin's
   installStyles() will inject it.
   ════════════════════════════════════════════════════════════════════════ */

/* ── 1. Tokens ─────────────────────────────────────────────────────────── */
.hd {
  --hd-font: var(--font-sans, "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Segoe UI", system-ui, sans-serif);
  --hd-wl: 320px;            /* open width of the left column */
  --hd-wr: 344px;            /* open width of the right column */
  --hd-rail: 18px;           /* what is left of a hidden column */
  --hd-top: 56px;
  --hd-ease: .28s cubic-bezier(.3, .1, .2, 1);
}
.hd[data-theme="dark"] {
  --hd-bg: #17191c;
  --hd-canvas: #131518;
  --hd-raise: #1f2226;
  --hd-veil: rgba(19, 21, 24, .88);
  --hd-line: rgba(255, 255, 255, .075);
  --hd-line-2: rgba(255, 255, 255, .16);
  --hd-tick: rgba(255, 255, 255, .15);
  --hd-text: #e9e7e2;
  --hd-text-2: #adaba5;
  --hd-text-3: #86857f;
  --hd-accent: #8fb1d9;
  --hd-now: #d9a55c;
  --hd-ok: #86bd9b;
  --hd-bad: #dc8479;
  --hd-g-people: #86bd9b;
  --hd-g-projects: #d4ad6c;
  --hd-g-decisions: #d2919a;
  --hd-g-concepts: #86aad4;
  --hd-g-papers: #aca3d6;
  /* "바뀐 날" graph colours, today first */
  --hd-day-0: #f0b45a;
  --hd-day-1: #e5866f;
  --hd-day-2: #d17bb0;
  --hd-day-3: #a78be0;
  --hd-day-4: #6f9fe0;
  --hd-day-5: #5fb7b0;
  --hd-day-6: #8fbf7a;
  color-scheme: dark;
}
.hd[data-theme="light"] {
  --hd-bg: #f5f5f3;
  --hd-canvas: #fbfbfa;
  --hd-raise: #ffffff;
  --hd-veil: rgba(251, 251, 250, .9);
  --hd-line: rgba(20, 24, 28, .09);
  --hd-line-2: rgba(20, 24, 28, .2);
  --hd-tick: rgba(20, 24, 28, .17);
  --hd-text: #1d2023;
  --hd-text-2: #555a60;
  --hd-text-3: #696e74;
  --hd-accent: #3f6594;
  --hd-now: #9a6410;
  --hd-ok: #3f7d5c;
  --hd-bad: #b24a3f;
  --hd-g-people: #4d8a68;
  --hd-g-projects: #a37a2c;
  --hd-g-decisions: #b05c6b;
  --hd-g-concepts: #4571a6;
  --hd-g-papers: #7166ad;
  --hd-day-0: #b7740c;
  --hd-day-1: #c0553d;
  --hd-day-2: #ad3f82;
  --hd-day-3: #6d4fb8;
  --hd-day-4: #2f63b3;
  --hd-day-5: #24807a;
  --hd-day-6: #4f8a35;
  color-scheme: light;
}
/* Optional skin for the real plugin: follow the user's Hermes theme instead of this palette. */
.hd[data-skin="host"] {
  --hd-bg: var(--ui-surface, #17191c);
  --hd-canvas: var(--ui-surface, #131518);
  --hd-text: var(--ui-text-primary, #e9e7e2);
  --hd-text-2: var(--ui-text-secondary, #adaba5);
  --hd-text-3: var(--ui-text-tertiary, #86857f);
  --hd-line: var(--ui-stroke-secondary, rgba(255, 255, 255, .075));
  --hd-accent: var(--ui-accent, #8fb1d9);
  --hd-ok: var(--ui-green, #86bd9b);
  --hd-now: var(--ui-yellow, #d9a55c);
}

/* ── 2. Base ───────────────────────────────────────────────────────────── */
.hd, .hd *, .hd *::before, .hd *::after { box-sizing: border-box; }
.hd {
  position: relative;
  height: 100%;
  min-height: 600px;
  display: grid;
  grid-template-rows: var(--hd-top) minmax(0, 1fr);
  background: var(--hd-bg);
  color: var(--hd-text);
  font: 400 13px/1.5 var(--hd-font);
  font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased;
  container: hd / inline-size;
  overflow: hidden;
}
:where(.hd) :where(h2, h3, p, ul, ol, figure) { margin: 0; padding: 0; }
:where(.hd) :where(ul, ol) { list-style: none; }
:where(.hd) :where(button, input) { font: inherit; color: inherit; }
:where(.hd) :where(button) { background: none; border: 0; padding: 0; cursor: pointer; }
.hd :focus-visible { outline: 2px solid var(--hd-accent); outline-offset: 2px; border-radius: 4px; }
.hd-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

/* ── 3. Icons: service marks in small tinted tiles, monograms as the fallback ── */
.hd-ic { --s: 16px; display: inline-grid; place-items: center; width: var(--s); height: var(--s); flex: none; border-radius: 4px;
  background: color-mix(in srgb, var(--ic, var(--hd-text-3)) 18%, transparent); color: color-mix(in srgb, var(--ic, var(--hd-text-3)) 72%, var(--hd-text)); position: relative; }
.hd-ic svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; }
.hd-ic svg .f { fill: currentColor; stroke: none; }
.hd-ic--mono { font-size: calc(var(--s) * .58); font-weight: 600; line-height: 1; }
.hd-ic.is-bad::after { content: ""; position: absolute; right: -3px; top: -3px; width: 7px; height: 7px; border-radius: 50%; background: var(--hd-bad); border: 1.5px solid var(--hd-bg); }
.hd-ui { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; flex: none; }

/* ── 4. Top bar: clock · day ruler · sources ───────────────────────────── */
.hd-top { display: grid; grid-template-columns: var(--hd-wl) minmax(0, 1fr) var(--hd-wr); border-bottom: 1px solid var(--hd-line); }
.hd-clock { display: flex; align-items: baseline; gap: 12px; padding: 0 24px; min-width: 0; align-self: center; white-space: nowrap; }
.hd-clock__time { font-size: 28px; font-weight: 300; line-height: 1; letter-spacing: -.02em; }
.hd-clock__sec { font-size: 12px; font-weight: 400; color: var(--hd-text-3); margin-left: 3px; letter-spacing: 0; }
.hd-clock__date { font-size: 13px; color: var(--hd-text-2); }
.hd-clock__date b { font-weight: 600; color: var(--hd-text); margin-right: 6px; }

.hd-ruler { position: relative; margin: 0 28px; min-width: 0; }
.hd-ruler__axis { position: absolute; left: 0; right: 0; top: 29px; height: 1px; background: var(--hd-line-2); }
.hd-ruler__tick { position: absolute; top: 29px; width: 1px; height: 4px; background: var(--hd-line-2); }
.hd-ruler__label { position: absolute; top: 36px; transform: translateX(-50%); color: var(--hd-text-3); font-size: 10px; line-height: 1.2; }
.hd-ruler__event { position: absolute; top: 21px; height: 4px; border-radius: 2px; background: var(--hd-text-2); min-width: 3px; }
.hd-ruler__event.is-past { background: var(--hd-tick); }
.hd-ruler__event.is-now { background: var(--hd-now); }
.hd-ruler__mark { position: absolute; top: 26.5px; width: 6px; height: 6px; margin-left: -3px; border-radius: 50%; border: 1px solid var(--hd-text-2); background: var(--hd-bg); }
.hd-ruler__mark.is-past { border-color: var(--hd-tick); }
.hd-ruler__now { position: absolute; top: 9px; height: 25px; width: 1px; background: var(--hd-now); }
.hd-ruler__now::after { content: attr(data-label); position: absolute; top: -3px; left: 5px; font-size: 10px; font-weight: 600; font-style: normal; line-height: 1.2; color: var(--hd-now); white-space: nowrap; }
.hd-ruler__now.is-flip::after { left: auto; right: 5px; }

.hd-status { display: flex; align-items: center; justify-content: flex-end; gap: 10px; padding: 0 20px; min-width: 0; }
.hd-synced { font-size: 12px; color: var(--hd-text-3); white-space: nowrap; margin-right: 2px; }
.hd-iconbtn { width: 28px; height: 28px; display: grid; place-items: center; border-radius: 7px; color: var(--hd-text-2); flex: none; }
.hd-iconbtn:hover { background: var(--hd-line); color: var(--hd-text); }
.hd-refresh { width: 22px; height: 22px; }
.hd-refresh svg { width: 13px; height: 13px; }
.hd-refresh.is-busy svg { animation: hd-spin 0.9s linear infinite; }
.hd-refresh:disabled { cursor: default; }
@keyframes hd-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .hd-refresh.is-busy svg { animation: none; opacity: 0.5; } }
.hd-seg { display: flex; padding: 2px; border-radius: 7px; background: var(--hd-line); }
.hd-seg button { padding: 2px 9px; border-radius: 5px; font-size: 12px; color: var(--hd-text-2); white-space: nowrap; }
.hd-seg button[aria-pressed="true"] { background: var(--hd-raise); color: var(--hd-text); box-shadow: 0 0 0 1px var(--hd-line); }

/* ── 5. Body grid and collapsible side columns ─────────────────────────── */
.hd-body { --hd-col-l: var(--hd-wl); --hd-col-r: var(--hd-wr); position: relative; display: grid; grid-template-columns: var(--hd-col-l) 1fr var(--hd-col-r); min-height: 0; transition: grid-template-columns var(--hd-ease); }
.hd[data-left="closed"] .hd-body { --hd-col-l: var(--hd-rail); }
.hd[data-right="closed"] .hd-body { --hd-col-r: var(--hd-rail); }
.hd-col { min-width: 0; min-height: 0; overflow: hidden; display: flex; }
.hd-col--time { justify-content: flex-end; }       /* content keeps its width and leaves through the outer edge */
.hd-col__inner { flex: none; width: var(--hd-wl); height: 100%; overflow-y: auto; padding: 14px 24px 18px; scrollbar-width: thin; scrollbar-color: var(--hd-line-2) transparent; transition: opacity var(--hd-ease), visibility 0s; }
.hd-col--work .hd-col__inner { width: var(--hd-wr); padding: 14px 20px 18px; }
.hd[data-left="closed"] .hd-col--time .hd-col__inner, .hd[data-right="closed"] .hd-col--work .hd-col__inner { opacity: 0; visibility: hidden; transition: opacity var(--hd-ease), visibility 0s .28s; }
.hd-center { min-width: 0; min-height: 0; display: grid; grid-template-rows: minmax(0, 1fr) auto; border-inline: 1px solid var(--hd-line); background: var(--hd-canvas); container: center / inline-size; }
.hd-tabs { display: none; }

/* handle on each boundary: a small pill while the column is open, a full-height rail once it is hidden */
.hd-handle { position: absolute; z-index: 3; top: 50%; width: 14px; height: 44px; margin-top: -22px; display: grid; place-items: center; border-radius: 7px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line-2); color: var(--hd-text-3); opacity: .75; transition: left var(--hd-ease), right var(--hd-ease), opacity .15s; }
.hd-body:hover .hd-handle, .hd-handle:focus-visible { opacity: 1; }
.hd-handle:hover { color: var(--hd-text); }
.hd-handle svg { width: 10px; height: 10px; }
.hd-handle--l { left: calc(var(--hd-col-l) - 7px); }
.hd-handle--r { right: calc(var(--hd-col-r) - 7px); }
.hd[data-left="closed"] .hd-handle--l, .hd[data-right="closed"] .hd-handle--r { top: 0; margin-top: 0; width: var(--hd-rail); height: 100%; border-radius: 0; background: transparent; box-shadow: none; opacity: 1; }
.hd[data-left="closed"] .hd-handle--l { left: 0; }
.hd[data-right="closed"] .hd-handle--r { right: 0; }
.hd[data-left="closed"] .hd-handle--l:hover, .hd[data-right="closed"] .hd-handle--r:hover { background: var(--hd-line); }
.hd[data-left="closed"] .hd-handle--l svg, .hd[data-right="closed"] .hd-handle--r svg { transform: rotate(180deg); }

/* ── 6. Section ────────────────────────────────────────────────────────── */
.hd-sec + .hd-sec { margin-top: 18px; }
.hd-sec__head { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 24px; padding-bottom: 7px; margin-bottom: 6px; border-bottom: 1px solid var(--hd-line); }
.hd-sec__head h2 { font-size: 13px; font-weight: 600; white-space: nowrap; }
.hd-sec__meta { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--hd-text-3); white-space: nowrap; min-width: 0; }
.hd-sec__meta b { font-weight: 500; color: var(--hd-text-2); }
/* a narrow panel cuts its header note short instead of running it into the next panel */
.hd-sec__toggle { flex: none; }
.hd-sec__note { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.hd-note { font-size: 12px; color: var(--hd-text-3); }

/* ── 7. Meter: fine ticks, filled to scale (the fill edge sits at exactly value ÷ max) ── */
.hd-meter { position: relative; height: 16px; flex: 1 1 auto; min-width: 0; }
.hd-meter__ticks { position: absolute; left: 0; right: 0; bottom: 0; height: 10px;
  -webkit-mask: repeating-linear-gradient(to right, #000 0 1px, transparent 1px 3px); mask: repeating-linear-gradient(to right, #000 0 1px, transparent 1px 3px); }
.hd-meter__mark { position: absolute; top: 0; width: 0; height: 0; margin-left: -3.5px; border: 3.5px solid transparent; border-top: 5px solid var(--hd-text-2); border-bottom: 0; }
.hd-meter__over { position: absolute; left: 0; bottom: 3px; height: 4px; min-width: 2px; border-radius: 1px; }
.hd-meter--plain { height: 10px; }

/* ── 9. Timeline ───────────────────────────────────────────────────────── */
.hd-tl__row { display: grid; grid-template-columns: 38px 13px minmax(0, 1fr) 16px; column-gap: 9px; }
.hd-tl__time { font-size: 12px; line-height: 20px; padding-top: 3px; color: var(--hd-text-2); text-align: right; }
.hd-tl__rail { position: relative; }
.hd-tl__rail::before { content: ""; position: absolute; left: 6px; top: 0; bottom: 0; width: 1px; background: var(--hd-line-2); }
.hd-tl__row:first-child .hd-tl__rail::before { top: 10px; }
.hd-tl__row:last-child .hd-tl__rail::before { bottom: calc(100% - 12px); }
.hd-tl__dot { position: absolute; left: 3px; top: 9px; width: 7px; height: 7px; border-radius: 50%; border: 1.5px solid var(--hd-text-2); background: var(--hd-bg); }
.hd-tl__body { padding: 3px 0 5px; min-width: 0; }
.hd-tl__title { font-weight: 500; line-height: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd-tl__detail { font-size: 12px; line-height: 18px; color: var(--hd-text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd-tl__src { align-self: start; margin-top: 5px; }
.hd-tl__row.is-past .hd-tl__time, .hd-tl__row.is-past .hd-tl__title { color: var(--hd-text-3); font-weight: 400; }
.hd-tl__row.is-past .hd-tl__dot { border-color: var(--hd-text-3); background: var(--hd-text-3); }
.hd-tl__row.is-past .hd-tl__src { opacity: .5; }
.hd-tl__row.is-next .hd-tl__dot { background: var(--hd-text-2); }
/* the running event: the rail is filled to scale (elapsed ÷ duration) */
.hd-tl__row.is-now .hd-tl__title { font-weight: 600; }
.hd-tl__row.is-now .hd-tl__time { color: var(--hd-now); font-weight: 600; }
.hd-tl__row.is-now .hd-tl__dot { border-color: var(--hd-now); background: var(--hd-now); }
.hd-tl__fill { position: absolute; left: 5.5px; top: 12px; width: 2px; border-radius: 1px; background: var(--hd-now); }
.hd-tl__caret { position: absolute; left: 1px; width: 11px; height: 2px; margin-top: -1px; border-radius: 1px; background: var(--hd-now); }
.hd-tl__live { font-size: 12px; line-height: 18px; color: var(--hd-now); }
/* now line between events when nothing is running */
.hd-tl__row--gap .hd-tl__time { color: var(--hd-now); font-weight: 600; }
.hd-tl__row--gap .hd-tl__body { padding: 3px 0; font-size: 12px; line-height: 20px; color: var(--hd-now); }
.hd-tl__row--gap .hd-tl__dot { border-radius: 1px; width: 11px; height: 2px; left: 1px; top: 12px; border: 0; background: var(--hd-now); }
/* due / reset markers and untimed items: one quiet line each on the same axis */
.hd-tl__row--mark .hd-tl__time, .hd-tl__row--loose .hd-tl__time { color: var(--hd-text-3); padding-top: 1px; }
.hd-tl__row--mark .hd-tl__body, .hd-tl__row--loose .hd-tl__body { display: flex; gap: 6px; padding: 1px 0 2px; font-size: 12px; line-height: 20px; color: var(--hd-text-2); white-space: nowrap; }
.hd-tl__row--mark .hd-tl__body span:last-child, .hd-tl__row--loose .hd-tl__body span:first-child { overflow: hidden; text-overflow: ellipsis; }
.hd-tl__row--mark .hd-tl__body em { font-style: normal; color: var(--hd-text-3); }
.hd-tl__row--mark .hd-tl__dot, .hd-tl__row--loose .hd-tl__dot { top: 9px; left: 4px; width: 5px; height: 5px; border-width: 1px; border-color: var(--hd-text-3); }
.hd-tl__row--mark .hd-tl__src, .hd-tl__row--loose .hd-tl__src { margin-top: 3px; }
.hd-tl__row--mark.is-past .hd-tl__body { color: var(--hd-text-3); }
.hd-tl__row--loose .hd-tl__rail::before { background: none; border-left: 1px dashed var(--hd-line-2); }
.hd-tl__row--loose .hd-tl__body { color: var(--hd-text); font-size: 13px; }
.hd-tl__row--loose .hd-tl__body span + span { color: var(--hd-text-3); font-size: 12px; flex: none; }
.hd-tl__row--loose:not(.hd-tl__row--loose ~ .hd-tl__row--loose) { margin-top: 5px; }

/* ── 10. Rows shared by lists ──────────────────────────────────────────── */
.hd-row { display: grid; align-items: center; column-gap: 10px; padding: 3px 0; min-width: 0; }
.hd-row__main { min-width: 0; }
.hd-row__title { line-height: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd-row__detail { font-size: 12px; line-height: 18px; color: var(--hd-text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd-row__time { font-size: 12px; color: var(--hd-text-3); white-space: nowrap; }
.hd-badge { font-size: 11px; line-height: 16px; padding: 0 6px; border-radius: 8px; background: var(--hd-line); color: var(--hd-text-2); white-space: nowrap; }
.hd-badge--bad { background: color-mix(in srgb, var(--hd-bad) 16%, transparent); color: var(--hd-bad); }

.hd-week .hd-row { grid-template-columns: 46px 42px minmax(0, 1fr) 16px; }
.hd-week__day { font-weight: 600; text-align: right; white-space: nowrap; }
.hd-week__day small { font-size: 11px; font-weight: 400; color: var(--hd-text-3); margin-left: 3px; }
.hd-week .hd-row__main { display: flex; align-items: baseline; gap: 8px; }
.hd-week .hd-row__title { flex: 0 1 auto; }
.hd-week .hd-row__detail { flex: 1 10 0; }
.hd-week li + li.is-newday { border-top: 1px solid var(--hd-line); }

/* ── 11. D-day: one shared 90-day axis, then the list ──────────────────── */
.hd-hz { position: relative; height: 42px; margin: 2px 4px 0; }
.hd-hz__axis { position: absolute; left: 0; right: 0; top: 22px; height: 1px; background: var(--hd-line-2); }
.hd-hz__tick { position: absolute; top: 22px; width: 1px; height: 4px; background: var(--hd-line-2); }
.hd-hz__label { position: absolute; top: 29px; font-size: 10px; line-height: 1.2; color: var(--hd-text-3); transform: translateX(-50%); white-space: nowrap; }
.hd-hz__label--edge { transform: none; }
.hd-hz__dot { position: absolute; top: 19px; width: 7px; height: 7px; margin-left: -3.5px; border-radius: 50%; background: var(--hd-text); box-shadow: 0 0 0 2px var(--hd-bg); }
.hd-hz__dot.is-near { background: var(--hd-now); }
.hd-hz__num { position: absolute; top: 2px; font-size: 11px; line-height: 1.2; font-weight: 600; transform: translateX(-50%); color: var(--hd-text-2); }
.hd-hz__num.is-near { color: var(--hd-now); }
.hd-dday .hd-row { grid-template-columns: 44px minmax(0, 1fr) auto; }
.hd-dday__d { font-weight: 600; }
.hd-dday__d.is-near { color: var(--hd-now); }

/* ── 12. TODO ──────────────────────────────────────────────────────────── */
.hd-tally { display: flex; gap: 2px; }
.hd-tally i { width: 7px; height: 4px; border-radius: 1px; background: var(--hd-tick); }
.hd-tally i.on { background: var(--hd-text-2); }
.hd-todo__add { border-radius: 8px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line); margin: 8px 0 3px; }
.hd-todo__add:focus-within { box-shadow: 0 0 0 1px var(--hd-accent); }
.hd-todo__addrow { display: grid; grid-template-columns: 30px minmax(0, 1fr) auto; align-items: center; }
.hd-todo__plus { text-align: center; color: var(--hd-text-3); font-size: 16px; font-weight: 300; }
.hd-todo input[type="text"] { width: 100%; height: 32px; border: 0; background: transparent; outline: none; }
.hd-todo input::placeholder, .hd-search input::placeholder { color: var(--hd-text-3); }
.hd-kbd { font-size: 10px; line-height: 14px; color: var(--hd-text-3); border: 1px solid var(--hd-line-2); border-radius: 4px; padding: 0 5px; margin-right: 8px; }
.hd-todo__opts { display: none; align-items: center; gap: 8px; flex-wrap: wrap; padding: 7px 8px 8px; border-top: 1px solid var(--hd-line); }
.hd-todo__add:focus-within .hd-todo__opts, .hd-todo__add.has-text .hd-todo__opts, .hd-todo__edit .hd-todo__opts { display: flex; }
.hd-todo input[type="datetime-local"] { height: 26px; padding: 0 6px; border: 0; border-radius: 6px; box-shadow: 0 0 0 1px var(--hd-line-2); background: transparent; font-size: 12px; color: var(--hd-text-2); min-width: 0; flex: 1 1 140px; outline: none; }
.hd-todo input[type="datetime-local"]:focus { box-shadow: 0 0 0 1px var(--hd-accent); }
.hd-btn { height: 26px; padding: 0 11px; border-radius: 6px; font-size: 12px; font-weight: 500; white-space: nowrap; background: var(--hd-text); color: var(--hd-bg); }
.hd-btn:hover { opacity: .88; }
.hd-btn--quiet { background: none; color: var(--hd-text-2); box-shadow: 0 0 0 1px var(--hd-line-2); }
.hd-btn--danger { background: none; color: var(--hd-bad); margin-left: auto; padding: 0 2px; }
.hd-break { flex-basis: 100%; height: 0; }
.hd-priseg { display: flex; padding: 2px; border-radius: 7px; background: var(--hd-line); }
.hd-priseg label { display: flex; align-items: center; gap: 5px; padding: 0 8px; height: 22px; border-radius: 5px; font-size: 12px; color: var(--hd-text-2); cursor: pointer; }
.hd-priseg input { position: absolute; opacity: 0; pointer-events: none; }
.hd-priseg label:has(input:checked) { background: var(--hd-raise); color: var(--hd-text); box-shadow: 0 0 0 1px var(--hd-line); }
.hd-priseg label:has(input:focus-visible) { outline: 2px solid var(--hd-accent); }

.hd-todo__item { display: grid; grid-template-columns: 16px minmax(0, 1fr) auto 14px 16px; align-items: center; column-gap: 9px; min-height: 33px; border-bottom: 1px solid var(--hd-line); }
.hd-todo__item:last-child { border-bottom: 0; }
.hd-check { width: 16px; height: 16px; border-radius: 5px; box-shadow: inset 0 0 0 1.5px var(--hd-line-2); display: grid; place-items: center; color: var(--hd-bg); }
.hd-check:hover { box-shadow: inset 0 0 0 1.5px var(--hd-text-2); }
.hd-check svg { width: 10px; height: 10px; opacity: 0; }
.hd-check[aria-checked="true"] { background: var(--hd-text-2); box-shadow: none; }
.hd-check[aria-checked="true"] svg { opacity: 1; }
.hd-todo__text { text-align: left; line-height: 20px; padding: 6px 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: text; }
.hd-todo__due { font-size: 12px; color: var(--hd-text-2); white-space: nowrap; }
.hd-todo__due.is-soon { color: var(--hd-now); }
.hd-todo__due.is-over { color: var(--hd-bad); }
/* priority: three rising bars, as many filled as the level */
.hd-pri { display: grid; place-items: center; width: 14px; height: 16px; }
.hd-pri svg, .hd-priseg svg { width: 12px; height: 12px; flex: none; }
.hd-pri rect, .hd-priseg rect { fill: var(--hd-tick); }
.hd-pri rect.on, .hd-priseg rect.on { fill: var(--hd-text-2); }
.hd-pri--1 rect.on, .hd-priseg .p1 rect.on { fill: var(--hd-now); }
.hd-todo__del { width: 16px; height: 16px; border-radius: 4px; color: var(--hd-text-3); opacity: 0; font-size: 14px; line-height: 1; }
.hd-todo__item:hover .hd-todo__del, .hd-todo__del:focus-visible { opacity: 1; }
.hd-todo__del:hover { color: var(--hd-bad); }
.hd-todo__item.is-done .hd-todo__text { color: var(--hd-text-3); text-decoration: line-through; text-decoration-color: var(--hd-line-2); }
.hd-todo__item.is-done .hd-todo__due, .hd-todo__item.is-done .hd-pri { opacity: .45; }
.hd-todo__edit { border-radius: 8px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-accent); margin: 5px 0; }
.hd-todo__edit input[type="text"] { padding: 0 10px; }
.hd-todo__empty { padding: 14px 0 6px; font-size: 12px; color: var(--hd-text-3); }

/* ── 13. Mail ──────────────────────────────────────────────────────────── */
.hd-mail .hd-row { grid-template-columns: 22px minmax(0, 1fr) auto; align-items: start; padding: 3px 0; }
.hd-mail .hd-ic { --s: 22px; border-radius: 6px; margin-top: 2px; }
.hd-mail .hd-row__time { line-height: 20px; }

/* ── 14. Password field (the people lock) ────────────────────────────────── */
.hd-lock__field { display: flex; gap: 6px; width: 100%; max-width: 236px; margin-top: 7px; }
.hd-lock__field input { height: 28px; padding: 0 10px; border-radius: 7px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line-2); min-width: 0; }
.hd-lock__field input:focus { box-shadow: 0 0 0 1px var(--hd-accent); }
.hd-lock__field .hd-btn { height: 28px; }
.hd-lock__err { font-size: 11px; line-height: 14px; color: var(--hd-bad); }
.hd-lock__err:empty { display: none; }

/* ── 15. Graph ─────────────────────────────────────────────────────────── */
.hd-graph { position: relative; min-height: 300px; overflow: hidden; --dock: 66px; }
.hd-graph canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; }
.hd-hud { position: absolute; z-index: 1; }
.hd-hud--title { top: 18px; left: 22px; pointer-events: none; }
.hd-hud--title h2 { font-size: 14px; font-weight: 600; }
.hd-hud--title p { font-size: 12px; color: var(--hd-text-2); margin-top: 1px; }
.hd-hud--title p b { font-weight: 500; color: var(--hd-ok); }
/* node labels drawn under the title stay behind a halo of the canvas colour, so the counts stay legible */
/* Graph labels pass under the title block: a veil keeps the title and its tabs readable. */
.hd-hud--title { padding: 6px 10px; margin: -6px -10px; border-radius: 8px; background: var(--hd-veil); }
.hd-hud--search { top: 16px; right: 20px; width: 208px; border-radius: 8px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line); }
.hd-hud--search:focus-within { box-shadow: 0 0 0 1px var(--hd-accent); }
.hd-search { display: grid; grid-template-columns: 30px minmax(0, 1fr) auto; align-items: center; height: 30px; color: var(--hd-text-3); }
.hd-search .hd-ui { margin-left: 10px; }
.hd-search input { border: 0; background: transparent; outline: none; font-size: 12px; min-width: 0; height: 28px; color: var(--hd-text); }
.hd-search input::-webkit-search-cancel-button { display: none; }
.hd-search output { font-size: 11px; padding: 0 9px; white-space: nowrap; }
.hd-search .hd-kbd { margin-right: 8px; }
.hd-hud--search:has(.hd-hits) { width: 260px; }
.hd-hits { list-style: none; margin: 0; padding: 4px; border-top: 1px solid var(--hd-line); max-height: min(46vh, 380px); overflow-y: auto; }
.hd-hits button { display: flex; align-items: center; gap: 8px; width: 100%; padding: 4px 7px; border-radius: 5px; font-size: 12px; text-align: left; color: var(--hd-text); }
.hd-hits button:hover, .hd-hits button:focus-visible { background: var(--hd-line); outline: none; }
.hd-hits button i { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--gc, var(--hd-text-3)); box-shadow: 0 0 6px var(--gc, transparent); }
.hd-hits button span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd-hits__more { font-size: 11px; color: var(--hd-text-3); padding: 5px 11px 7px; }
.hd-hud--zoom { right: 20px; bottom: calc(var(--dock) + 12px); display: flex; border-radius: 8px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line); overflow: hidden; }
.hd-hud--zoom button { min-width: 30px; height: 26px; padding: 0 6px; font-size: 12px; color: var(--hd-text-2); font-variant-numeric: tabular-nums; }
.hd-hud--zoom button + button { border-left: 1px solid var(--hd-line); }
.hd-hud--zoom button:hover { color: var(--hd-text); background: var(--hd-line); }
.hd-hud--dock { left: 0; right: 0; bottom: 0; height: var(--dock); display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: auto auto; align-content: center; column-gap: 20px; row-gap: 2px; padding: 0 22px; border-top: 1px solid var(--hd-line); background: var(--hd-veil); }
.hd-focus__head { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
.hd-focus__kind { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--hd-text-2); flex: none; }
.hd-focus__kind i, .hd-legend__btn i, .hd-brain .hd-row i { width: 7px; height: 7px; border-radius: 50%; background: var(--gc, var(--hd-text-3)); flex: none; }
.hd-focus__name { font-size: 14px; font-weight: 600; line-height: 22px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd-focus__state { font-size: 12px; color: var(--hd-text-3); white-space: nowrap; flex: none; }
.hd-focus__facts { display: flex; align-items: baseline; gap: 12px; min-width: 0; font-size: 12px; color: var(--hd-text-2); white-space: nowrap; }
.hd-focus__facts b { font-weight: 600; color: var(--hd-text); margin-right: 3px; }
.hd-focus__near { min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--hd-text-3); }
.hd-hint { font-size: 12px; color: var(--hd-text-3); text-align: right; white-space: nowrap; align-self: center; }
.hd-legend { display: flex; align-items: center; gap: 2px; margin-right: -7px; }
.hd-legend__btn { display: flex; align-items: center; gap: 5px; padding: 1px 7px; border-radius: 6px; font-size: 12px; white-space: nowrap; }
.hd-legend__btn span:last-child { font-size: 11px; color: var(--hd-text-3); }
.hd-legend__btn[aria-pressed="false"] { color: var(--hd-text-3); text-decoration: line-through; }
.hd-legend__btn[aria-pressed="false"] i { background: transparent; box-shadow: inset 0 0 0 1px var(--hd-text-3); }
.hd-legend__btn:hover { background: var(--hd-line); }
.hd-hud--lock { left: 20px; bottom: calc(var(--dock) + 12px); }
.hd-plock { display: flex; align-items: center; gap: 8px; padding: 5px 10px; border-radius: 8px; font-size: 12px; color: var(--hd-text-2); background: var(--hd-veil); box-shadow: 0 0 0 1px var(--hd-line-2); }
.hd-plock .hd-btn { height: 24px; }
.hd-plock__open { gap: 6px; }
.hd-plock__open:hover { color: var(--hd-text); }
.hd-plock--ask { flex-direction: column; align-items: stretch; gap: 4px; }
.hd-plock--ask .hd-lock__field { margin-top: 0; }

/* ── 16. Deck under the graph ──────────────────────────────────────────── */
.hd-deck { position: relative; display: grid; grid-template-columns: var(--hd-deck-cols, minmax(0, 1.15fr) minmax(0, .9fr) minmax(0, .9fr) minmax(0, 1fr)); border-top: 1px solid var(--hd-line); background: var(--hd-bg); }
.hd-deck > .hd-slot { min-width: 0; min-height: 0; }
.hd-deck > .hd-slot > .hd-sec { margin: 0; padding: 14px 20px 14px; min-width: 0; }
.hd-deck > .hd-slot + .hd-slot { border-left: 1px solid var(--hd-line); }
.hd-brain .hd-row { grid-template-columns: 7px minmax(0, 1fr) auto; padding: 2px 0; cursor: default; border-radius: 4px; }
.hd-brain .hd-row:hover .hd-row__title span:first-child, .hd-brain .hd-row:focus-visible .hd-row__title span:first-child { text-decoration: underline; text-decoration-color: var(--hd-line-2); text-underline-offset: 3px; }
.hd-brain .hd-row__title { display: flex; gap: 8px; }
.hd-brain .hd-row__title span:first-child { overflow: hidden; text-overflow: ellipsis; }
.hd-brain .hd-row__title span + span { color: var(--hd-text-3); font-size: 12px; flex: none; }
.hd-papers__big { display: flex; align-items: baseline; justify-content: space-between; margin: 6px 0 7px; }
.hd-papers__big b { font-size: 24px; font-weight: 300; line-height: 1.15; letter-spacing: -.02em; }
.hd-papers__big span { color: var(--hd-text-2); margin-left: 4px; }
.hd-papers__big em { font-style: normal; font-size: 13px; color: var(--hd-text-2); }
.hd-key { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: 9px; font-size: 12px; color: var(--hd-text-2); }
.hd-key span { display: flex; align-items: center; gap: 5px; white-space: nowrap; }
.hd-marklabel { display: flex; align-items: baseline; gap: 5px; white-space: nowrap; margin: -1px -5px; padding: 1px 5px; border-radius: 5px; text-align: left; }
.hd-key .hd-marklabel { align-items: center; }
.hd-marklabel:hover { background: var(--hd-line); color: var(--hd-text); }
.hd-marklabel[aria-pressed="true"] { color: var(--hd-text); box-shadow: inset 0 0 0 1px var(--hd-ok); }
.hd-papers__big .hd-marklabel span { margin-left: 0; }
.hd-key i { width: 3px; height: 9px; border-radius: 1px; background: var(--kc); }
.hd-key i.hd-key__over { width: 9px; height: 4px; }
.hd-chores .hd-row { grid-template-columns: 16px minmax(0, 1fr) auto 36px; padding: 2px 0; }
.hd-chores .hd-row__time { text-align: right; }
.hd-chores .is-okmark { font-size: 12px; color: var(--hd-text-3); }

/* ── 17. Narrower windows ──────────────────────────────────────────────── */
@container hd (max-width: 1419px) {
  .hd-top, .hd-body { --hd-wl: 296px; --hd-wr: 328px; }
  .hd-col__inner { padding-inline: 20px; }
  .hd-col--work .hd-col__inner { padding-inline: 16px; }
  .hd-clock { padding: 0 20px; }
}
/* below ~1240 the two side columns share one slot behind tabs; the slot hides as a whole */
@container hd (max-width: 1239px) {
  .hd-top { grid-template-columns: auto minmax(0, 1fr) auto; }
  .hd-body { --hd-wr: 336px; grid-template-columns: 1fr var(--hd-col-r); grid-template-rows: 36px minmax(0, 1fr); }
  .hd-center { grid-column: 1; grid-row: 1 / 3; border-left: 0; }
  .hd-tabs { display: grid; grid-template-columns: 1fr 1fr; grid-column: 2; grid-row: 1; width: var(--hd-wr); border-bottom: 1px solid var(--hd-line); overflow: hidden; }
  .hd-tabs button { font-size: 12px; color: var(--hd-text-3); border-bottom: 1px solid transparent; margin-bottom: -1px; }
  .hd-tabs button[aria-selected="true"] { color: var(--hd-text); border-bottom-color: var(--hd-text); }
  .hd-col { grid-column: 2; grid-row: 2; justify-content: flex-start; }
  .hd-col .hd-col__inner, .hd-col--work .hd-col__inner { width: var(--hd-wr); }
  .hd[data-pane="time"] .hd-col--work, .hd[data-pane="work"] .hd-col--time { display: none; }
  .hd[data-right="closed"] .hd-tabs { visibility: hidden; }
  .hd[data-right="closed"] .hd-col .hd-col__inner { opacity: 0; visibility: hidden; }
  .hd[data-left="closed"]:not([data-right="closed"]) .hd-col--time .hd-col__inner { opacity: 1; visibility: visible; }
  .hd-handle--l { display: none; }
  .hd-deck { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .hd-deck > .hd-slot:nth-child(odd of .hd-slot) { border-left: 0; }
  .hd-deck > .hd-slot:nth-child(n + 3 of .hd-slot) { border-top: 1px solid var(--hd-line); }
  .hd-split--l, .hd-split--deckcol { display: none; }
}
/* below ~860 the graph goes on top, the two columns sit side by side under it, and the page scrolls */
@container hd (max-width: 859px) {
  .hd-ruler { display: none; }
  .hd-top { grid-template-columns: minmax(0, 1fr) auto; }
  .hd-body, .hd[data-left] .hd-body { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: max-content max-content; grid-auto-rows: max-content; overflow-y: auto; transition: none; }
  .hd-center { grid-column: 1 / 3; grid-row: 1; display: block; border: 0; border-bottom: 1px solid var(--hd-line); }
  .hd-graph { height: 440px; }
  .hd-tabs, .hd-handle, .hd-split { display: none; }
  .hd[data-pane] .hd-col { display: block; grid-row: 2; overflow: visible; }
  .hd[data-pane] .hd-col--time { grid-column: 1; }
  .hd[data-pane] .hd-col--work { grid-column: 2; border-left: 1px solid var(--hd-line); }
  .hd[data-pane][data-left][data-right] .hd-col .hd-col__inner { width: auto; height: auto; overflow: visible; opacity: 1; visibility: visible; }
}
@container hd (max-width: 619px) {
  .hd-body, .hd[data-left] .hd-body { grid-template-columns: minmax(0, 1fr); }
  .hd-center { grid-column: 1; }
  .hd[data-pane] .hd-col--work { grid-column: 1; grid-row: 3; border-left: 0; border-top: 1px solid var(--hd-line); }
  .hd-synced { display: none; }
}
@container center (max-width: 640px) {
  .hd-graph { --dock: 90px; }
  .hd-hud--dock { grid-template-columns: minmax(0, 1fr); }
  .hd-hint { display: none; }
  .hd-legend { margin-left: -7px; }
  .hd-hud--search { width: 168px; }
}
/* too narrow for the title's view tabs and the search side by side: the search takes the top row */
@container center (max-width: 539px) {
  .hd-hud--search, .hd-hud--search:has(.hd-hits) { left: 20px; width: auto; }
  .hd-hud--title { top: 58px; }
}
/* too narrow for the deck's panels side by side: they wrap, each at least 210px wide, and the
   drag-to-resize widths stand down (their headers and rows used to run into one another) */
@container center (max-width: 1099px) {
  .hd-deck { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); grid-auto-rows: max-content; gap: 1px; max-height: 46vh; overflow-y: auto; scrollbar-width: thin; }
  .hd-deck > .hd-slot { box-shadow: 1px 0 0 var(--hd-line), 0 1px 0 var(--hd-line); }
  .hd-deck > .hd-slot + .hd-slot { border-left: 0; }
  .hd-split--deckcol { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .hd, .hd *, .hd *::before, .hd *::after { transition: none !important; animation: none !important; }
}
`
