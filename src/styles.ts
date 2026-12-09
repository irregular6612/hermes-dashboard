/** The design stylesheet plus what the plugin adds: section folding, the view switch, the note reader,
 *  the board, notices and the toast. Injected once; removed when the plugin unloads. */
import { DESIGN_CSS } from './design.css'

const EXTRA = `
.hd-root { height: 100%; min-height: 0; }
.hd { height: 100%; }
.hd-dim { color: var(--hd-text-3) !important; }
.hd-link { font-size: 12px; color: var(--hd-accent); text-decoration: none; white-space: nowrap; }
.hd-link:hover { text-decoration: underline; }
.hd-empty { padding: 6px 0 2px; }
.hd-foot { margin-top: 6px; }
.hd-plain { margin-top: 4px; }
.hd-plain li { font-size: 12px; line-height: 18px; color: var(--hd-text-2); padding: 2px 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd-notice { font-size: 12px; line-height: 17px; color: var(--hd-text-2); padding: 6px 9px; margin: 0 0 10px; border-radius: 7px; background: var(--hd-line); }
.hd-notice--quiet { background: none; box-shadow: inset 0 0 0 1px var(--hd-line); color: var(--hd-text-3); }
.hd-notice--bad { background: color-mix(in srgb, var(--hd-bad) 12%, transparent); color: var(--hd-bad); }
.hd-notice code { font-size: 11px; user-select: all; overflow-wrap: anywhere; }
.hd-code { display: block; width: 100%; max-width: 280px; margin-top: 6px; padding: 5px 7px; border-radius: 6px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line-2); font-size: 11px; line-height: 15px; text-align: left; user-select: all; overflow-wrap: anywhere; }

/* section folding */
.hd-sec__toggle { display: flex; align-items: center; gap: 5px; min-width: 0; text-align: left; }
.hd-sec__chev { width: 10px; height: 10px; color: var(--hd-text-3); opacity: 0; transition: transform var(--hd-ease), opacity .15s; }
.hd-sec__head:hover .hd-sec__chev, .hd-sec__toggle:focus-visible .hd-sec__chev, .hd-sec.is-folded .hd-sec__chev { opacity: 1; }
.hd-sec.is-folded .hd-sec__chev { transform: rotate(-90deg); }
.hd-sec.is-folded .hd-sec__head { margin-bottom: 0; }

/* timeline extras: study rows open their notes */
.hd-tl__stack { min-width: 0; }
.hd-tl__more { width: 100%; text-align: left; }
.hd-tl__more:disabled { cursor: default; }
.hd-tl__more:not(:disabled):hover span:first-child { text-decoration: underline; text-decoration-color: var(--hd-line-2); text-underline-offset: 3px; }
.hd-tl__lines { padding: 0 0 6px; }
.hd-tl__lines li { font-size: 12px; line-height: 17px; color: var(--hd-text-2); padding: 1px 0; }

/* centre: graph or board, the reader over either */
.hd-stage { position: relative; min-height: 0; display: grid; }
.hd-stage > .hd-graph, .hd-stage > .hd-board { grid-area: 1 / 1; min-height: 0; }
.hd-hud--title { pointer-events: none; }
.hd-hud__row { display: flex; align-items: center; gap: 12px; }
.hd-viewseg { pointer-events: auto; }
.hd-papers__open { text-align: left; cursor: pointer; }
.hd-papers__open:hover { text-decoration: underline; text-decoration-color: var(--hd-line-2); text-underline-offset: 3px; }
.hd-days { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; margin: 6px 0 0 -7px; pointer-events: auto; max-width: min(560px, calc(100vw - 48px)); }
.hd-days button { display: flex; align-items: center; gap: 5px; padding: 1px 7px; border-radius: 6px; font-size: 12px; white-space: nowrap; color: var(--hd-text-2); }
.hd-days button:hover:not(:disabled) { background: var(--hd-line); }
.hd-days__all[aria-pressed="true"] { color: var(--hd-text); background: var(--hd-line); }
.hd-days__chip i { width: 7px; height: 7px; border-radius: 50%; background: var(--gc); flex: none; }
.hd-days__chip span:last-child { font-size: 11px; color: var(--hd-text-3); }
.hd-days__chip[aria-pressed="true"] { color: var(--hd-text); box-shadow: inset 0 0 0 1px var(--gc); }
.hd-days__chip:disabled { opacity: .4; cursor: default; }
.hd-marks { margin-top: 2px; }
.hd-marks__label { font-size: 12px; color: var(--hd-text-3); padding: 1px 7px; }
.hd-focus__name { text-align: left; min-width: 0; }
.hd-focus__name:hover { text-decoration: underline; text-decoration-color: var(--hd-line-2); text-underline-offset: 3px; }
.hd-deck__list { max-height: 168px; overflow-y: auto; scrollbar-width: thin; }
.hd-brain .hd-row { cursor: pointer; }
/* layout: panels in movable slots, splitters between areas (layout.ts, components/layout-ui.tsx) */
.hd-slot { position: relative; }
.hd-col__inner > .hd-slot + .hd-slot { margin-top: 18px; }
.hd-slot > .hd-sec + .hd-sec { margin-top: 18px; }
.hd-grip { position: absolute; z-index: 2; top: 3px; left: -17px; width: 14px; height: 20px; display: grid; place-items: center; border-radius: 4px; color: var(--hd-text-3); opacity: 0; cursor: grab; transition: opacity .15s; }
.hd-grip svg { width: 8px; height: 14px; fill: currentColor; stroke: none; }
.hd-slot:hover > .hd-grip, .hd-grip:focus-visible { opacity: 1; }
.hd-grip:hover { color: var(--hd-text); background: var(--hd-line); }
.hd-grip:active { cursor: grabbing; }
.hd-deck > .hd-slot > .hd-grip { top: 16px; left: 3px; }
.hd-slot.is-dragging { opacity: .35; }
.hd-slot.is-drop-before::before, .hd-slot.is-drop-after::after { content: ""; position: absolute; z-index: 3; left: 0; right: 0; height: 2px; border-radius: 1px; background: var(--hd-accent); pointer-events: none; }
.hd-slot.is-drop-before::before { top: -10px; }
.hd-slot.is-drop-after::after { bottom: -10px; }
.hd-deck > .hd-slot.is-drop-before::before, .hd-deck > .hd-slot.is-drop-after::after { top: 8px; bottom: 8px; width: 2px; height: auto; }
.hd-deck > .hd-slot.is-drop-before::before { left: -1px; right: auto; }
.hd-deck > .hd-slot.is-drop-after::after { right: -1px; left: auto; }
.hd-col__inner.is-drop-end { box-shadow: inset 0 -2px 0 var(--hd-accent); }
.hd-deck.is-drop-end { box-shadow: inset -2px 0 0 var(--hd-accent); }
.hd.is-moving .hd-deck.is-empty { min-height: 72px; }
.hd-deck.is-fixed:has(> .hd-slot > .hd-sec:not(.is-folded)) { height: var(--hd-deck-height); overflow: hidden; }
.hd-deck.is-fixed > .hd-slot > .hd-sec { height: 100%; overflow-y: auto; scrollbar-width: thin; }
.hd-deck.is-fixed .hd-deck__list { max-height: none; }
.hd-split { position: absolute; z-index: 2; touch-action: none; }
.hd-split::after { content: ""; position: absolute; background: var(--hd-accent); opacity: 0; transition: opacity .15s; }
.hd-split:hover::after, .hd-split:focus-visible::after, .hd-resizing .hd-split:active::after { opacity: .7; }
.hd-split--x { top: 0; bottom: 0; width: 7px; cursor: col-resize; }
.hd-split--x::after { top: 0; bottom: 0; left: 3px; width: 1px; }
.hd-split--y { left: 0; right: 0; height: 7px; cursor: row-resize; }
.hd-split--y::after { left: 0; right: 0; top: 3px; height: 1px; }
.hd-split--l { left: calc(var(--hd-col-l) - 4px); }
.hd-split--r { right: calc(var(--hd-col-r) - 4px); }
.hd-split--deckh { top: -4px; }
.hd-split--deckcol { right: -4px; }
.hd-concepts .hd-key span { white-space: normal; }
.hd-resizing, .hd-resizing * { user-select: none; }
.hd-resizing--x, .hd-resizing--x * { cursor: col-resize !important; }
.hd-resizing--y, .hd-resizing--y * { cursor: row-resize !important; }
.hd-resizing .hd-body, .hd-resizing .hd-top, .hd-resizing .hd-handle { transition: none; }
.hd-papers__recent { margin-top: 10px; border-top: 1px solid var(--hd-line); padding-top: 4px; max-height: 96px; }
.hd-papers__recent .hd-row { grid-template-columns: minmax(0, 1fr) auto auto; padding: 1px 0; }
.hd-papers__recent .hd-row__title { font-size: 12px; color: var(--hd-text-2); }

.hd-reader { position: absolute; z-index: 4; top: 12px; right: 12px; bottom: calc(var(--dock, 66px) + 12px); width: min(620px, calc(100% - 24px)); display: flex; flex-direction: column; border-radius: 10px; background: var(--hd-bg); box-shadow: 0 0 0 1px var(--hd-line-2), 0 12px 40px rgba(0,0,0,.28); overflow: hidden; }
.hd-reader__head { display: flex; align-items: center; gap: 8px; padding: 10px 12px 10px 16px; border-bottom: 1px solid var(--hd-line); }
.hd-reader__head h2 { flex: 1; min-width: 0; font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd-reader__conflict { display: flex; align-items: center; gap: 8px; padding: 8px 16px; font-size: 12px; color: var(--hd-now); background: color-mix(in srgb, var(--hd-now) 10%, transparent); }
.hd-reader__conflict span { flex: 1; }
.hd-reader__body { flex: 1; overflow-y: auto; padding: 14px 20px 24px; font-size: 13px; line-height: 1.65; scrollbar-width: thin; }
.hd-reader__body h1, .hd-reader__body h2, .hd-reader__body h3 { margin: 1.1em 0 .4em; font-weight: 600; line-height: 1.3; }
.hd-reader__body h1 { font-size: 18px; } .hd-reader__body h2 { font-size: 15px; } .hd-reader__body h3 { font-size: 13.5px; }
.hd-reader__body p, .hd-reader__body ul, .hd-reader__body ol, .hd-reader__body blockquote, .hd-reader__body table { margin: 0 0 .7em; }
.hd-reader__body ul, .hd-reader__body ol { padding-left: 1.3em; list-style: revert; }
.hd-reader__body a { color: var(--hd-accent); text-decoration: none; }
.hd-reader__body a:hover { text-decoration: underline; }
.hd-reader__body blockquote { padding-left: 10px; border-left: 2px solid var(--hd-line-2); color: var(--hd-text-2); }
.hd-reader__body table { border-collapse: collapse; font-size: 12px; }
.hd-wikilink { padding: 0; border: 0; background: none; font: inherit; color: var(--hd-accent); cursor: pointer; text-align: left; }
.hd-wikilink:hover { text-decoration: underline; }
.hd-reader.hd-basev { width: min(960px, calc(100% - 24px)); }
.hd-basev__count { font-size: 12px; color: var(--hd-text-3); white-space: nowrap; }
.hd-basev__tabs { display: flex; gap: 4px; padding: 6px 12px; border-bottom: 1px solid var(--hd-line); overflow-x: auto; }
.hd-basev__tab { padding: 3px 9px; border-radius: 6px; font-size: 12px; color: var(--hd-text-2); white-space: nowrap; }
.hd-basev__tab[aria-selected="true"] { background: var(--hd-line); color: var(--hd-text); }
.hd-basev__body { flex: 1; overflow: auto; padding-bottom: 16px; scrollbar-width: thin; }
.hd-basev__body > .hd-note, .hd-basev__body > .hd-notice { margin: 14px 16px; }
.hd-basev__table { border-collapse: collapse; font-size: 12px; min-width: 100%; }
.hd-basev__table th { position: sticky; top: 0; z-index: 1; background: var(--hd-bg); text-align: left; font-weight: 600; color: var(--hd-text-2); padding: 7px 10px; border-bottom: 1px solid var(--hd-line-2); white-space: nowrap; }
.hd-basev__table td { padding: 6px 10px; border-bottom: 1px solid var(--hd-line); vertical-align: top; max-width: 320px; line-height: 1.45; }
.hd-basev__table th:first-child, .hd-basev__table td:first-child { padding-left: 16px; }
.hd-basev__table tbody tr:hover td { background: var(--hd-raise); }
.hd-reader__body th, .hd-reader__body td { border: 1px solid var(--hd-line); padding: 3px 7px; }
.hd-reader__body code { font-size: 12px; background: var(--hd-line); border-radius: 4px; padding: 0 4px; }
.hd-reader__body pre { overflow-x: auto; background: var(--hd-line); border-radius: 6px; padding: 8px 10px; }
.hd-reader__edit { flex: 1; resize: none; border: 0; outline: none; padding: 14px 20px; background: var(--hd-raise); color: var(--hd-text); font: 13px/1.6 var(--hd-font); }

/* board */
.hd-board { display: flex; flex-direction: column; min-width: 0; padding: 16px 0 0; }
.hd-board__head { display: flex; align-items: center; gap: 12px; padding: 0 22px 12px; }
.hd-board__head h2 { font-size: 14px; font-weight: 600; }
.hd-board__head .hd-sec__meta { margin-left: auto; }
.hd-board__empty { padding: 10px 22px; max-width: 520px; }
.hd-board__cols { flex: 1; min-height: 0; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(136px, 1fr); gap: 10px; padding: 0 16px 16px; overflow-x: auto; scrollbar-width: thin; }
.hd-col-b { display: flex; flex-direction: column; min-height: 0; border-radius: 10px; background: color-mix(in srgb, var(--hd-line) 55%, transparent); padding: 8px; }
.hd-col-b.is-over { box-shadow: inset 0 0 0 1px var(--hd-accent); }
.hd-col-b__head { display: flex; align-items: baseline; gap: 6px; padding: 2px 4px 8px; }
.hd-col-b__head h3 { font-size: 12px; font-weight: 600; }
.hd-col-b__head span { font-size: 12px; color: var(--hd-text-3); }
.hd-col-b__head .hd-link { margin-left: auto; }
.hd-col-b__cards { flex: 1; min-height: 40px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; scrollbar-width: thin; }
.hd-card { border-radius: 8px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line); }
.hd-card:hover { box-shadow: 0 0 0 1px var(--hd-line-2); }
.hd-card[draggable] { cursor: grab; }
.hd-card.is-done .hd-card__title { color: var(--hd-text-3); text-decoration: line-through; text-decoration-color: var(--hd-line-2); }
.hd-card--add { margin-bottom: 6px; }
.hd-card__main { display: flex; flex-direction: column; gap: 5px; width: 100%; padding: 8px 10px; text-align: left; }
.hd-card__title { line-height: 18px; overflow-wrap: anywhere; }
.hd-card__meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-height: 16px; }
.hd-chip { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; font-size: 11px; color: var(--hd-text-2); }
.hd-chip > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd-input { width: 100%; height: 30px; padding: 0 10px; border: 0; border-radius: 7px; background: transparent; outline: none; color: var(--hd-text); font: inherit; }
.hd-input::placeholder { color: var(--hd-text-3); }
.hd-select { height: 26px; padding: 0 6px; border: 0; border-radius: 6px; box-shadow: 0 0 0 1px var(--hd-line-2); background: var(--hd-raise); color: var(--hd-text); font: inherit; font-size: 12px; max-width: 240px; }
.hd-check-label { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--hd-text-2); }
.hd-modal { position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; background: var(--hd-veil); }
.hd-modal__box { width: min(440px, calc(100% - 32px)); display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 10px; background: var(--hd-bg); box-shadow: 0 0 0 1px var(--hd-line-2), 0 12px 40px rgba(0,0,0,.28); }
.hd-modal__box .hd-input { box-shadow: 0 0 0 1px var(--hd-line-2); background: var(--hd-raise); font-weight: 500; }
.hd-modal__row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--hd-text-2); }
.hd-modal__row > span:first-child { width: 52px; color: var(--hd-text-3); }
.hd-modal__actions { display: flex; justify-content: flex-end; gap: 8px; }
.hd-toast { position: absolute; z-index: 6; left: 50%; bottom: 18px; transform: translateX(-50%); max-width: min(560px, calc(100% - 32px)); padding: 8px 14px; border-radius: 8px; background: var(--hd-text); color: var(--hd-bg); font-size: 12px; box-shadow: 0 8px 24px rgba(0,0,0,.25); }
.hd-todo__item .hd-pri { cursor: default; }

/* task status colours (calm, from the v2 palette; Completed muted) */
.hd[data-theme="dark"] { --hd-st-inbox: #9aa4b0; --hd-st-next: #d4ad6c; --hd-st-todo: #aca3d6; --hd-st-doing: #86aad4; --hd-st-done: #6f7a73; --hd-st-other: #86857f; }
.hd[data-theme="light"] { --hd-st-inbox: #5f6b78; --hd-st-next: #9a6c1e; --hd-st-todo: #6a5fa8; --hd-st-doing: #3f6aa0; --hd-st-done: #9aa39d; --hd-st-other: #696e74; }
.hd-st { display: inline-block; width: 7px; height: 7px; border-radius: 50%; flex: none; margin-right: 6px; vertical-align: 1px; background: var(--stc, var(--hd-st-other)); }
.hd-st--inbox, .hd-st-edge--inbox, .hd-st-top--inbox { --stc: var(--hd-st-inbox); }
.hd-st--next, .hd-st-edge--next, .hd-st-top--next { --stc: var(--hd-st-next); }
.hd-st--todo, .hd-st-edge--todo, .hd-st-top--todo { --stc: var(--hd-st-todo); }
.hd-st--doing, .hd-st-edge--doing, .hd-st-top--doing { --stc: var(--hd-st-doing); }
.hd-st--done, .hd-st-edge--done, .hd-st-top--done { --stc: var(--hd-st-done); }
.hd-st--other, .hd-st-edge--other, .hd-st-top--other { --stc: var(--hd-st-other); }
.hd-card--st { box-shadow: inset 3px 0 0 var(--stc), 0 0 0 1px var(--hd-line); }
.hd-card--st:hover { box-shadow: inset 3px 0 0 var(--stc), 0 0 0 1px var(--hd-line-2); }
.hd-card--st .hd-card__main { padding-left: 13px; }
.hd-col-b__head { border-top: 2px solid var(--stc, transparent); margin: -8px -8px 0; padding: 8px 12px 8px; border-radius: 10px 10px 0 0; align-items: center; }
.hd-col-b__head .hd-st { margin-right: 0; }
.hd-todo__text .hd-st { margin-right: 7px; }
.hd-modal__status { display: flex; align-items: center; font-size: 12px; color: var(--hd-text-2); }

/* card menu, delete confirm, undo toast */
.hd-menu-veil { position: fixed; inset: 0; z-index: 7; }
.hd-menu { position: fixed; min-width: 180px; padding: 4px; border-radius: 8px; background: var(--hd-bg); box-shadow: 0 0 0 1px var(--hd-line-2), 0 10px 30px rgba(0,0,0,.28); display: flex; flex-direction: column; }
.hd-menu button { display: flex; align-items: center; gap: 0; text-align: left; padding: 5px 9px; border-radius: 5px; font-size: 12px; color: var(--hd-text); }
.hd-menu button:hover, .hd-menu button:focus-visible { background: var(--hd-line); outline: none; }
.hd-menu .is-danger { color: var(--hd-bad); border-top: 1px solid var(--hd-line); border-radius: 0 0 5px 5px; margin-top: 2px; }
.hd-confirm { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 9px 10px; border-radius: 8px; font-size: 12px; color: var(--hd-text); background: color-mix(in srgb, var(--hd-bad) 10%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--hd-bad) 35%, transparent); }
.hd-confirm span { flex: 1 1 220px; }
.hd-btn--danger-solid { background: var(--hd-bad); color: var(--hd-bg); }
.hd-modal__actions .hd-btn--danger { margin-left: 0; margin-right: auto; padding: 0 6px; }
.hd-toast { display: flex; align-items: center; gap: 12px; }
.hd-toast__action { font-size: 12px; font-weight: 600; color: var(--hd-bg); text-decoration: underline; text-underline-offset: 3px; }

/* task body in the card editor */
.hd-modal__box--wide { width: min(680px, calc(100% - 32px)); max-height: calc(100% - 32px); overflow-y: auto; scrollbar-width: thin; }
.hd-tbody { border-top: 1px solid var(--hd-line); padding-top: 10px; display: flex; flex-direction: column; gap: 6px; }
.hd-tbody__head { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; color: var(--hd-text-2); }
.hd-tbody__head > span { margin-right: auto; }
.hd-tbody__view { font-size: 13px; line-height: 1.6; max-height: 320px; overflow-y: auto; padding-right: 4px; scrollbar-width: thin; }
.hd-tbody__view p, .hd-tbody__view ul, .hd-tbody__view ol, .hd-tbody__view blockquote, .hd-tbody__view pre { margin: 0 0 .45em; }
.hd-tbody__view ul, .hd-tbody__view ol { padding-left: 1.3em; list-style: revert; }
.hd-tbody__h1 { font-size: 16px; font-weight: 600; margin: .6em 0 .3em; } .hd-tbody__h2 { font-size: 14.5px; font-weight: 600; margin: .6em 0 .3em; } .hd-tbody__h3 { font-size: 13.5px; font-weight: 600; margin: .5em 0 .25em; }
.hd-tbody__view blockquote { padding-left: 10px; border-left: 2px solid var(--hd-line-2); color: var(--hd-text-2); }
.hd-tbody__code { white-space: pre-wrap; font-size: 12px; background: var(--hd-line); border-radius: 6px; padding: 7px 9px; }
.hd-tbody__view hr { border: 0; border-top: 1px solid var(--hd-line-2); margin: .6em 0; }
.hd-tbody__todo span { margin-right: 6px; color: var(--hd-text-2); }
.hd-tbody__todo.is-done { color: var(--hd-text-3); text-decoration: line-through; text-decoration-color: var(--hd-line-2); }
.hd-tbody__callout { display: flex; gap: 8px; padding: 7px 9px; border-radius: 7px; background: var(--hd-line); margin-bottom: .45em; }
.hd-tbody__toggle summary { cursor: pointer; }
.hd-tbody__kids { padding-left: 16px; }
.hd-tbody__ro { font-size: 12px; color: var(--hd-text-3); font-style: italic; }
.hd-tbody__edit { min-height: 220px; resize: vertical; border: 0; outline: none; border-radius: 7px; padding: 9px 10px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line-2); color: var(--hd-text); font: 13px/1.55 var(--hd-font); }
.hd-tbody__edit:focus { box-shadow: 0 0 0 1px var(--hd-accent); }
/* media board */
.hd-media__cols { grid-auto-columns: minmax(200px, 1fr); }
.hd-media .hd-card__main { gap: 3px; }
.hd-media__who { font-size: 12px; color: var(--hd-text-2); }
.hd-media__facts { font-size: 11px; color: var(--hd-text-3); }
.hd-media__comment { font-size: 12px; line-height: 17px; color: var(--hd-text-2); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-top: 2px; }
.hd-media__topics { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 3px; }
.hd-media__topics .hd-badge { font-size: 10.5px; line-height: 15px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.hd-media__foot { display: flex; align-items: center; gap: 8px; padding: 0 10px 8px 13px; }
.hd-media__foot .hd-link { margin-left: auto; font-size: 11px; }
.hd-media__empty { padding: 4px 6px; }
.hd-badge--warn { background: color-mix(in srgb, var(--hd-now) 16%, transparent); color: var(--hd-now); }
/* reader: 속성 (frontmatter) */
.hd-fm { padding: 6px 16px 8px; border-bottom: 1px solid var(--hd-line); }
.hd-fm__head { display: flex; align-items: center; gap: 10px; }
.hd-fm__toggle { display: flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: var(--hd-text-2); }
.hd-fm__chev { width: 10px; height: 10px; transform: rotate(-90deg); transition: transform var(--hd-ease); }
.hd-fm__toggle[aria-expanded="true"] .hd-fm__chev { transform: none; }
.hd-fm__list { display: grid; grid-template-columns: max-content minmax(0, 1fr); column-gap: 14px; row-gap: 3px; margin: 8px 0 2px; max-height: 220px; overflow-y: auto; scrollbar-width: thin; }
.hd-fm__row { display: contents; }
.hd-fm__list dt { font-size: 12px; color: var(--hd-text-3); white-space: nowrap; }
.hd-fm__list dd { margin: 0; font-size: 12px; line-height: 18px; color: var(--hd-text); overflow-wrap: anywhere; }
.hd-fm__chips { display: flex; flex-wrap: wrap; gap: 3px; }
.hd-fm__edit { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
.hd-fm__yaml { min-height: 150px; max-height: 300px; resize: vertical; border: 0; outline: none; border-radius: 7px; padding: 8px 10px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line-2); color: var(--hd-text); font: 12px/1.55 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre; tab-size: 2; }
.hd-fm__yaml:focus { box-shadow: 0 0 0 1px var(--hd-accent); }
.hd-fm__warn { font-size: 12px; color: var(--hd-now); }
/* below ~860 the page scrolls: the reader covers the dashboard, not the scrolled body, and never the
   window around it (fixed positioning let it run under the host app's panels) */
@container hd (max-width: 859px) {
  .hd-stage { display: block; position: static; }
  .hd-body { position: static; }
  .hd-board { height: 520px; }
  .hd-reader { bottom: 12px; }
  .hd .hd-deck { max-height: none; }
}
@container center (max-width: 1099px) {
  .hd-deck.is-fixed:has(> .hd-slot > .hd-sec:not(.is-folded)) { overflow-y: auto; }
  .hd-deck.is-fixed > .hd-slot > .hd-sec { height: auto; overflow: visible; }
}
`

export function installStyles(): () => void {
  if (typeof document === 'undefined') return () => undefined
  let el = document.getElementById('hermes-dashboard-style')
  if (!el) {
    el = document.createElement('style')
    el.id = 'hermes-dashboard-style'
    document.head.appendChild(el)
  }
  el.textContent = DESIGN_CSS + EXTRA
  return () => el?.remove()
}
