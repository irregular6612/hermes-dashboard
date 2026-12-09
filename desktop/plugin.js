// src/plugin.tsx
import { host, PALETTE_AREA, ROUTES_AREA, SIDEBAR_NAV_AREA } from "@hermes/plugin-sdk";

// src/app.tsx
import { queryClient, useQuery, useTheme } from "@hermes/plugin-sdk";
import { useCallback as useCallback5, useEffect as useEffect6, useMemo as useMemo4, useRef as useRef4, useState as useState11 } from "react";

// src/components/common.tsx
import { createContext, useContext, useState } from "react";

// src/i18n.ts
var EN_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var KO_DAYS = ["\uC77C", "\uC6D4", "\uD654", "\uC218", "\uBAA9", "\uAE08", "\uD1A0"];
var plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
var EN = {
  // ── dates and durations ──
  days: EN_DAYS,
  /** top-left clock: "Wed, Dec 9" */
  clockDate: (d) => `${EN_DAYS[d.getDay()]}, ${EN_MONTHS[d.getMonth()]} ${d.getDate()}`,
  /** ISO week next to the clock date */
  week: (n) => `W${n}`,
  /** a month tick on the D-day axis */
  month: (d) => EN_MONTHS[d.getMonth()],
  /** a D-day row's date: "Wed, Dec 9" */
  ddayDate: (d) => `${EN_DAYS[d.getDay()]}, ${EN_MONTHS[d.getMonth()]} ${d.getDate()}`,
  /** a date with no year: "Dec 9" */
  shortDate: (d) => `${EN_MONTHS[d.getMonth()]} ${d.getDate()}`,
  today: "Today",
  tomorrow: "Tomorrow",
  yesterday: "Yesterday",
  overdue: (base) => `${base} \xB7 overdue`,
  /** a usage reset on today's axis */
  reset: "Reset",
  daysAgo: (d) => `${plural(d, "day")} ago`,
  /** "3h 18m", "48m" */
  span: (h, m2) => h ? m2 ? `${h}h ${m2}m` : `${h}h` : `${m2}m`,
  justNow: "just now",
  minutesAgo: (m2) => `${m2} min ago`,
  // ── page chrome ──
  panel: {
    dday: "Key dates",
    timeline: "Today",
    week: "Rest of the week",
    brain: "Brain changes",
    papers: "Paper wiki migration",
    concepts: "Concept note review",
    books: "Book note review",
    chores: "Automatic jobs",
    todo: "Tasks",
    mail: "Urgent mail"
  },
  lastSync: "When data last arrived",
  refreshAll: "Refresh everything",
  resetLayout: "Reset panel layout and sizes",
  resetLayoutTitle: "Put panels and sizes back as they were",
  toTheme: (dark) => dark ? "Switch to the light theme" : "Switch to the dark theme",
  timeColumn: "Schedule, in time order",
  workColumn: "Tasks and status",
  sidePanels: "Side panels",
  tabTime: "Time",
  tabWork: "Tasks \xB7 status",
  hideTime: "Hide the schedule panel",
  showTime: "Show the schedule panel",
  hideWork: "Hide the tasks panel",
  showWork: "Show the tasks panel",
  timeWidth: "Schedule panel width",
  workWidth: "Tasks panel width",
  deckHeight: "Height of the row under the graph",
  between: (a2, b) => `Between ${a2} and ${b}`,
  resizeTitle: (label) => `${label} \xB7 drag to resize, double-click to reset`,
  moveLabel: (label) => `Move ${label}`,
  moveTitle: (label) => `${label} \xB7 drag to another place or column (arrow keys work too)`,
  googleNotice: "Google Calendar is not connected \xB7 showing the morning briefing instead. In a terminal, run",
  todoSource: (state) => `Tasks (Notion) \xB7 ${state}`,
  ok: "OK",
  notConnected: "not connected",
  // ── toasts ──
  addFailed: (msg) => `Could not add to Notion: ${msg}`,
  updateFailed: (msg) => `Could not save to Notion, so the change was undone: ${msg}`,
  trashed: (title) => `Moved '${title}' to the Notion trash.`,
  undo: "Undo",
  undoFailed: (msg) => `Could not undo: ${msg} \xB7 You can restore it from the Notion trash.`,
  deleteFailed: (msg) => `Could not delete: ${msg}`,
  mediaConflict: "The note changed elsewhere, so it was not moved.",
  reload: "Reload",
  moveFailed: (msg) => `Could not move: ${msg}`,
  notInGraph: (target) => `Not a note in the graph: ${target}`,
  notFoundInGraph: (title) => `Not found in the graph: ${title}`,
  // ── common ──
  loading: "Loading\u2026",
  checkAgain: "Check again",
  checkingAgain: "Checking again",
  checkAgainLabel: (label) => `Check ${label} again`,
  back: "Back",
  backTitle: "Back (\u2318[)",
  close: "Close",
  closeTitle: "Close (Esc)",
  cancel: "Cancel",
  save: "Save",
  edit: "Edit",
  add: "Add",
  delete: "Delete",
  refresh: "Refresh",
  none: "None",
  openInNotion: "Open in Notion",
  notionNotConnected: "Notion is not connected.",
  changedElsewhere: "It changed somewhere else.",
  overwrite: "Overwrite",
  saved: "Saved.",
  noChanges: "Nothing changed.",
  icon: {
    gmail: "Mail",
    gcal: "Calendar",
    hermes: "Hermes automatic jobs",
    todo: "Tasks",
    study: "Study",
    podcast: "Podcast"
  },
  // ── left column ──
  rulerLabel: "Today from 06:00 to 24:00",
  now: "Now",
  nowNext: (span2) => `Now \xB7 ${span2} until the next event`,
  nowNothingLeft: "Now \xB7 nothing left today",
  until: (time) => `until ${time}`,
  left: (span2) => `Now \xB7 ${span2} left`,
  noTime: "TBD",
  study: "Study",
  listen: "Listen",
  countLeft: (n) => `${n}`,
  leftWord: "left",
  todayTitle: "Today",
  nothingToday: "Nothing left today.",
  weekTitle: "Rest of the week",
  count: (n) => `${n}`,
  allDay: "All day",
  nothingThisWeek: "Nothing left this week.",
  ddayTitle: "Key dates",
  nextDays: (n) => `next ${n} days`,
  daysLeft: (title, n) => `${title}, ${plural(n, "day")} left`,
  // ── right column ──
  pri: { 1: "High", 2: "Medium", 3: "Low" },
  priority: "Priority",
  priorityOf: (p) => `Priority: ${p}`,
  openBoard: "Open board",
  error: "error",
  tasksTitle: "Tasks",
  focusNow: "to look at now",
  newTask: "New task (Inbox)",
  addTask: "Add a task (Inbox)",
  markDone: (title) => `Mark ${title} done`,
  openOnBoard: (status) => `${status} \xB7 open on the board`,
  inProgress: "in progress",
  nothingDue: "Nothing due today or in progress.",
  mailCount: (n) => `${n}`,
  mailTitle: "Urgent mail",
  noMail: "No urgent mail.",
  // ── deck ──
  kind: { people: "Person", projects: "Project", decisions: "Decision", concepts: "Concept", companies: "Company" },
  hoverToShow: "hover to show in the graph",
  brainTitle: "Brain changes",
  papersTitle: "Paper wiki migration",
  papersUnreadable: "Could not read the migration status.",
  papersDone: "Done",
  papersClaimed: "Running",
  papersFailed: "Failed",
  papersPending: "Waiting",
  onDemand: (n) => `on demand ${n}`,
  papersOfGoal: (goal) => `/ ${goal} papers`,
  papersMeter: (done, goal, read) => `Paper wiki migration ${done}/${goal}, of which ${read} read`,
  readDoneTitle: "Migrated papers whose Reading-Status is \u2705 Done. Click to light up only the read notes in the graph",
  readOfDone: (read, pct) => `Read ${read} \xB7 ${pct}% of done`,
  openNote: (title) => `Open ${title}`,
  conceptNoun: "Concept note",
  bookNoun: "Book note",
  unitNotes: "",
  unitBooks: "",
  reviewTitle: (noun) => `${noun} review`,
  reviewUnreadable: "Could not read the review status.",
  verDoingTitle: "Light up only notes whose Verified is \u25B6\uFE0F In progress",
  verDoneTitle: "Light up only notes whose Verified is \u2705 Done",
  reviewing: (n) => `In review ${n}`,
  reviewMeter: (noun, total, done, doing, _unit) => `${noun}s: ${done} of ${total} reviewed, ${doing} in review`,
  domainReviewed: (name, total, done, _unit) => `${name}: ${done} of ${total} reviewed`,
  choresTitle: "Automatic jobs",
  failedCount: (n) => `Failed ${n}`,
  allOk: "All OK",
  itemCount: (n) => `\xB7 ${n}`,
  noRecord: "no record",
  // ── graph ──
  centerView: "Centre view",
  viewWiki: "Wiki",
  viewBoard: "Board",
  viewMedia: "Media",
  mostLinked: "Most linked note",
  pinned: "Pinned \xB7 click empty space to let go",
  graphTitle: "Knowledge graph",
  graphCounts: (notes, links) => `${notes} notes \xB7 ${links} links \xB7 `,
  changedToday: (n) => `${n} changed today`,
  findInGraph: "Find a note in the graph",
  findNote: "Find a note",
  hitCount: (n) => `${n}`,
  hitsLabel: "Notes found",
  moreHits: (n) => `${n} more \xB7 narrow the search`,
  noHits: "No matching note",
  zoom: "Zoom",
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  fitAll: "Show everything",
  clickToRead: "Click to read",
  graphHint: "Drag to move \xB7 click to read \xB7 scroll to zoom",
  links: "links",
  otherAreas: "other areas",
  editedToday: "edited today",
  editedDays: (d) => `${plural(d, "day")}`,
  editedAgo: "ago",
  neighbours: (names, more) => `Neighbours ${names}${more > 0 ? ` +${more}` : ""}`,
  areas: "Areas shown",
  toggleArea: (label) => `Show or hide ${label}`,
  lockedCount: (n) => `${n} locked`,
  byDay: "By day changed",
  byDayTitle: "Colour the notes changed in the last 7 days by day",
  dayChanged: "Changed",
  onlyDay: (day, n) => `Show only the ${n} notes changed ${day.toLowerCase()}`,
  byMark: "By reading state",
  markLabel: "Reading",
  onlyMark: (key, status, n) => `Show only the ${n} notes whose ${key} is ${status}`,
  marks: { "read-done": "Read", "read-doing": "Reading", "ver-done": "Reviewed", "ver-doing": "In review" },
  // ── people lock ──
  enterPassword: "Enter the password.",
  peopleOpen: (left) => `People open \xB7 locks in ${left}`,
  lock: "Lock",
  peopleLockTitle: "Opens the people area for 10 minutes with its password",
  peopleLocked: "People locked",
  peoplePassword: "People area password",
  password: "Password",
  open: "Open",
  // ── board ──
  deleteConfirm: "Confirm delete",
  deleteQuestion: (title) => `Delete '${title}'? It moves to the Notion trash and can be undone for a few seconds.`,
  other: "Other",
  editTask: "Edit task",
  title: "Title",
  due: "Due",
  dateOnly: "Date only",
  clear: "Clear",
  project: "Project",
  archive: "Archive (hide from the board)",
  boardTitle: "Board",
  openTasks: "open \xB7 Notion Tasks",
  refreshBoard: "Refresh the board",
  taskBoard: "Task board",
  collapse: "Collapse",
  twoWeeks: "Last 2 weeks",
  addTo: (col) => `Add to ${col}`,
  addPlaceholder: "+ Add",
  openEdit: "Open \xB7 edit",
  moveTo: (col) => `To ${col}`,
  deleteEllipsis: "Delete\u2026",
  // ── task body ──
  unsupportedBlock: (label) => `Block that cannot be edited here \xB7 ${label}`,
  bodySaved: (u, i, d, moved) => `Saved \xB7 ${u} changed \xB7 ${i} added \xB7 ${d} deleted${moved ? " \xB7 lines written above the first block went right below it" : ""}`,
  body: "Body",
  editBody: "Edit body",
  saveBody: "Save body",
  bodyConflict: "The body changed in Notion. Copy what you wrote and reload.",
  bodyHelp: "One line is one block \xB7 # heading \xB7 - list \xB7 1. numbered \xB7 - [ ] to-do \xB7 > quote \xB7 ``` code \xB7 --- divider \xB7 \\ at the end of a line breaks inside the block \xB7 \u27E6read-only\u27E7 lines stay as they are.",
  bodyLoading: "Loading the body\u2026",
  onlyUnsupported: "This page has only blocks that cannot be edited here.",
  bodyEmpty: "The body is empty.",
  // ── reader ──
  savedGbrain: "Saved to gbrain and read back what gbrain stored. The file copy changes after the next sync.",
  readNote: "Note reader",
  media: "Media",
  wiki: "Wiki",
  properties: (n) => `Properties (${n})`,
  noProperties: "No properties",
  editYaml: "Edit properties (YAML)",
  managedKeys: (keys) => `${keys}: keys a skill manages. You can change them, but the next update may write them again.`,
  gbrainReformat: "When gbrain saves, it may reorder keys and change quotes and line breaks in long values.",
  yamlHelp: "Edit the YAML as is (key: value). Save with the Save button above; if you also edited the body, both are saved at once.",
  noPropertiesHelp: "This note has no properties. Click Add to create them.",
  editBodyLabel: "Edit body",
  // ── base view ──
  baseTable: "Base table",
  rowsOf: (shown, total) => `${shown} / ${total}`,
  rows: (n) => `${n}`,
  baseEmpty: "No notes match. Obsidian shows an empty table too.",
  // ── media board ──
  openNoteTitle: "Open the note",
  needsReview: "Needs review",
  openVideo: "Open video \u2197",
  mediaColumns: [{ id: "todo", label: "To watch" }, { id: "doing", label: "Watching" }, { id: "done", label: "Watched" }],
  mediaNotes: "Media notes",
  mediaCount: (folder) => ` \xB7 ${folder}`,
  refreshMedia: "Refresh media",
  empty: "None",
  // ── markdown placeholders ──
  attachment: (name) => `(attachment: ${name})`,
  picture: (alt) => `(image: ${alt})`
};
var KO = {
  days: KO_DAYS,
  clockDate: (d) => `${d.getMonth() + 1}\uC6D4 ${d.getDate()}\uC77C ${KO_DAYS[d.getDay()]}\uC694\uC77C`,
  week: (n) => `${n}\uC8FC\uCC28`,
  month: (d) => `${d.getMonth() + 1}\uC6D4`,
  ddayDate: (d) => `${d.getMonth() + 1}\uC6D4 ${d.getDate()}\uC77C ${KO_DAYS[d.getDay()]}`,
  shortDate: (d) => `${d.getMonth() + 1}.${d.getDate()}`,
  today: "\uC624\uB298",
  tomorrow: "\uB0B4\uC77C",
  yesterday: "\uC5B4\uC81C",
  overdue: (base) => `${base} \uC9C0\uB0A8`,
  reset: "\uB9AC\uC14B",
  daysAgo: (d) => `${d}\uC77C \uC804`,
  span: (h, m2) => h ? m2 ? `${h}\uC2DC\uAC04 ${m2}\uBD84` : `${h}\uC2DC\uAC04` : `${m2}\uBD84`,
  justNow: "\uBC29\uAE08",
  minutesAgo: (m2) => `${m2}\uBD84 \uC804`,
  panel: {
    dday: "\uC8FC\uC694 D-day",
    timeline: "\uC624\uB298 \uC77C\uC815",
    week: "\uB0A8\uC740 \uC77C\uC815",
    brain: "brain \uCD5C\uADFC \uBCC0\uACBD",
    papers: "\uB17C\uBB38 \uC704\uD0A4 \uC774\uC804",
    concepts: "\uAC1C\uB150 \uB178\uD2B8 \uAC80\uC218",
    books: "\uCC45 \uB178\uD2B8 \uAC80\uC218",
    chores: "\uC790\uB3D9 \uC791\uC5C5",
    todo: "\uD560 \uC77C",
    mail: "\uAE34\uAE09 \uBA54\uC77C"
  },
  lastSync: "\uB9C8\uC9C0\uB9C9\uC73C\uB85C \uB370\uC774\uD130\uB97C \uBC1B\uC740 \uB54C",
  refreshAll: "\uBAA8\uB450 \uC0C8\uB85C \uACE0\uCE68",
  resetLayout: "\uD328\uB110 \uBC30\uCE58\uC640 \uD06C\uAE30 \uB418\uB3CC\uB9AC\uAE30",
  resetLayoutTitle: "\uD328\uB110 \uBC30\uCE58\uC640 \uD06C\uAE30\uB97C \uCC98\uC74C\uB300\uB85C",
  toTheme: (dark) => dark ? "\uB77C\uC774\uD2B8 \uD14C\uB9C8\uB85C" : "\uB2E4\uD06C \uD14C\uB9C8\uB85C",
  timeColumn: "\uC2DC\uAC04\uC21C \uC77C\uC815",
  workColumn: "\uD560 \uC77C\uACFC \uC0C1\uD0DC",
  sidePanels: "\uC606 \uD328\uB110",
  tabTime: "\uC2DC\uAC04\uC21C",
  tabWork: "\uD560 \uC77C\xB7\uC0C1\uD0DC",
  hideTime: "\uC2DC\uAC04\uC21C \uD328\uB110 \uC228\uAE30\uAE30",
  showTime: "\uC2DC\uAC04\uC21C \uD328\uB110 \uBCF4\uC774\uAE30",
  hideWork: "\uD560 \uC77C\xB7\uC0C1\uD0DC \uD328\uB110 \uC228\uAE30\uAE30",
  showWork: "\uD560 \uC77C\xB7\uC0C1\uD0DC \uD328\uB110 \uBCF4\uC774\uAE30",
  timeWidth: "\uC2DC\uAC04\uC21C \uD328\uB110 \uB108\uBE44",
  workWidth: "\uD560 \uC77C\xB7\uC0C1\uD0DC \uD328\uB110 \uB108\uBE44",
  deckHeight: "\uADF8\uB798\uD504\uC640 \uC544\uB798 \uCE78 \uB192\uC774",
  between: (a2, b) => `${a2}\uC640 ${b} \uC0AC\uC774`,
  resizeTitle: (label) => `${label} \xB7 \uB04C\uC5B4\uC11C \uD06C\uAE30 \uC870\uC808, \uB450 \uBC88 \uB204\uB974\uBA74 \uCC98\uC74C \uD06C\uAE30`,
  moveLabel: (label) => `${label} \uC62E\uAE30\uAE30`,
  moveTitle: (label) => `${label} \xB7 \uB04C\uC5B4\uC11C \uB2E4\uB978 \uC790\uB9AC\xB7\uCE78\uC73C\uB85C \uC62E\uAE30\uAE30 (\uD654\uC0B4\uD45C \uD0A4\uB85C\uB3C4 \uC62E\uAE40)`,
  googleNotice: "Google \uCE98\uB9B0\uB354 \uC5F0\uACB0 \uC804 \xB7 \uC544\uCE68 \uBE0C\uB9AC\uD551\uC744 \uB300\uC2E0 \uBCF4\uC5EC \uC90D\uB2C8\uB2E4. \uD130\uBBF8\uB110\uC5D0\uC11C",
  todoSource: (state) => `\uD560 \uC77C (Notion) \xB7 ${state}`,
  ok: "\uC815\uC0C1",
  notConnected: "\uC5F0\uACB0 \uC804",
  addFailed: (msg) => `Notion\uC5D0 \uCD94\uAC00\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: ${msg}`,
  updateFailed: (msg) => `Notion\uC5D0 \uBC18\uC601\uD558\uC9C0 \uBABB\uD574 \uB418\uB3CC\uB838\uC2B5\uB2C8\uB2E4: ${msg}`,
  trashed: (title) => `'${title}'\uC744(\uB97C) Notion \uD734\uC9C0\uD1B5\uC73C\uB85C \uC62E\uACBC\uC2B5\uB2C8\uB2E4.`,
  undo: "\uB418\uB3CC\uB9AC\uAE30",
  undoFailed: (msg) => `\uB418\uB3CC\uB9AC\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: ${msg} \xB7 Notion \uD734\uC9C0\uD1B5\uC5D0\uC11C \uBCF5\uC6D0\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.`,
  deleteFailed: (msg) => `\uC0AD\uC81C\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: ${msg}`,
  mediaConflict: "\uB178\uD2B8\uAC00 \uB2E4\uB978 \uACF3\uC5D0\uC11C \uBC14\uB00C\uC5B4 \uC62E\uAE30\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.",
  reload: "\uB2E4\uC2DC \uBD88\uB7EC\uC624\uAE30",
  moveFailed: (msg) => `\uC62E\uAE30\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: ${msg}`,
  notInGraph: (target) => `\uADF8\uB798\uD504\uC5D0 \uC5C6\uB294 \uB178\uD2B8\uC785\uB2C8\uB2E4: ${target}`,
  notFoundInGraph: (title) => `\uADF8\uB798\uD504\uC5D0\uC11C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: ${title}`,
  loading: "\uBD88\uB7EC\uC624\uB294 \uC911\u2026",
  checkAgain: "\uB2E4\uC2DC \uD655\uC778",
  checkingAgain: "\uB2E4\uC2DC \uD655\uC778\uD558\uB294 \uC911",
  checkAgainLabel: (label) => `${label} \uB2E4\uC2DC \uD655\uC778`,
  back: "\uB4A4\uB85C",
  backTitle: "\uB4A4\uB85C (\u2318[)",
  close: "\uB2EB\uAE30",
  closeTitle: "\uB2EB\uAE30 (Esc)",
  cancel: "\uCDE8\uC18C",
  save: "\uC800\uC7A5",
  edit: "\uD3B8\uC9D1",
  add: "\uCD94\uAC00",
  delete: "\uC0AD\uC81C",
  refresh: "\uC0C8\uB85C \uACE0\uCE68",
  none: "\uC5C6\uC74C",
  openInNotion: "Notion\uC5D0\uC11C \uC5F4\uAE30",
  notionNotConnected: "Notion \uC5F0\uACB0 \uC804\uC785\uB2C8\uB2E4.",
  changedElsewhere: "\uB2E4\uB978 \uACF3\uC5D0\uC11C \uBC14\uB00C\uC5C8\uC2B5\uB2C8\uB2E4.",
  overwrite: "\uB36E\uC5B4\uC4F0\uAE30",
  saved: "\uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4.",
  noChanges: "\uBC14\uB010 \uAC83\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
  icon: { gmail: "\uBA54\uC77C", gcal: "\uCE98\uB9B0\uB354", hermes: "Hermes \uC790\uB3D9 \uC791\uC5C5", todo: "\uD560 \uC77C", study: "\uACF5\uBD80", podcast: "\uD31F\uCE90\uC2A4\uD2B8" },
  rulerLabel: "\uC624\uB298 06\uC2DC\uBD80\uD130 24\uC2DC\uAE4C\uC9C0\uC758 \uC77C\uC815 \uB208\uAE08",
  now: "\uC9C0\uAE08",
  nowNext: (span2) => `\uC9C0\uAE08 \xB7 \uB2E4\uC74C \uC77C\uC815\uAE4C\uC9C0 ${span2}`,
  nowNothingLeft: "\uC9C0\uAE08 \xB7 \uB0A8\uC740 \uC77C\uC815 \uC5C6\uC74C",
  until: (time) => `${time}\uAE4C\uC9C0`,
  left: (span2) => `\uC9C0\uAE08 \xB7 ${span2} \uB0A8\uC74C`,
  noTime: "\uBBF8\uC815",
  study: "\uACF5\uBD80",
  listen: "\uB4E3\uAE30",
  countLeft: (n) => `${n}\uAC74`,
  leftWord: "\uB0A8\uC74C",
  todayTitle: "\uC624\uB298 \uC77C\uC815",
  nothingToday: "\uC624\uB298 \uB0A8\uC740 \uC77C\uC815\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
  weekTitle: "\uC774\uBC88 \uC8FC \uB0A8\uC740 \uC77C\uC815",
  count: (n) => `${n}\uAC74`,
  allDay: "\uC885\uC77C",
  nothingThisWeek: "\uC774\uBC88 \uC8FC \uB0A8\uC740 \uC77C\uC815\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
  ddayTitle: "\uC8FC\uC694 D-day",
  nextDays: (n) => `\uC55E\uC73C\uB85C ${n}\uC77C`,
  daysLeft: (title, n) => `${title} ${n}\uC77C \uB0A8\uC74C`,
  pri: { 1: "\uB192\uC74C", 2: "\uBCF4\uD1B5", 3: "\uB0AE\uC74C" },
  priority: "\uC6B0\uC120\uC21C\uC704",
  priorityOf: (p) => `\uC6B0\uC120\uC21C\uC704 ${p}`,
  openBoard: "\uBCF4\uB4DC \uC5F4\uAE30",
  error: "\uC624\uB958",
  tasksTitle: "\uD560 \uC77C",
  focusNow: "\uC9C0\uAE08 \uBCFC \uAC83",
  newTask: "\uC0C8 \uD560 \uC77C (Inbox)",
  addTask: "\uD560 \uC77C \uCD94\uAC00 (Inbox)",
  markDone: (title) => `${title} \uC644\uB8CC \uD45C\uC2DC`,
  openOnBoard: (status) => `${status} \xB7 \uBCF4\uB4DC\uC5D0\uC11C \uC5F4\uAE30`,
  inProgress: "\uC9C4\uD589 \uC911",
  nothingDue: "\uC624\uB298 \uB9C8\uAC10\uC774\uB098 \uC9C4\uD589 \uC911\uC778 \uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
  mailCount: (n) => `${n}\uD1B5`,
  mailTitle: "\uAE34\uAE09 \uBA54\uC77C",
  noMail: "\uAE34\uAE09 \uBA54\uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
  kind: { people: "\uC0AC\uB78C", projects: "\uD504\uB85C\uC81D\uD2B8", decisions: "\uACB0\uC815", concepts: "\uAC1C\uB150", companies: "\uD68C\uC0AC" },
  hoverToShow: "\uC62C\uB9AC\uBA74 \uADF8\uB798\uD504\uC5D0 \uD45C\uC2DC",
  brainTitle: "brain \uCD5C\uADFC \uBCC0\uACBD",
  papersTitle: "\uB17C\uBB38 \uC704\uD0A4 \uC774\uC804",
  papersUnreadable: "\uC774\uC804 \uC0C1\uD0DC\uB97C \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.",
  papersDone: "\uC644\uB8CC",
  papersClaimed: "\uC9C4\uD589",
  papersFailed: "\uC2E4\uD328",
  papersPending: "\uB300\uAE30",
  onDemand: (n) => `\uD544\uC694\uD560 \uB54C ${n}`,
  papersOfGoal: (goal) => `/ ${goal}\uD3B8`,
  papersMeter: (done, goal, read) => `\uB17C\uBB38 \uC704\uD0A4 \uC774\uC804 ${done}/${goal}\uD3B8, \uADF8\uC911 \uC77D\uC74C ${read}\uD3B8`,
  readDoneTitle: "\uC774\uC804\uD55C \uB17C\uBB38 \uC911 Reading-Status\uAC00 \u2705 Done\uC778 \uB178\uD2B8. \uB204\uB974\uBA74 \uADF8\uB798\uD504\uC5D0\uC11C \uC77D\uC740 \uB178\uD2B8\uB9CC \uAC15\uC870",
  readOfDone: (read, pct) => `\uC77D\uC74C ${read} \xB7 \uC644\uB8CC\uC758 ${pct}%`,
  openNote: (title) => `${title} \uC5F4\uAE30`,
  conceptNoun: "\uAC1C\uB150 \uB178\uD2B8",
  bookNoun: "\uCC45 \uB178\uD2B8",
  unitNotes: "\uAC1C",
  unitBooks: "\uAD8C",
  reviewTitle: (noun) => `${noun} \uAC80\uC218`,
  reviewUnreadable: "\uAC80\uC218 \uC0C1\uD0DC\uB97C \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.",
  verDoingTitle: "Verified\uAC00 \u25B6\uFE0F In progress\uC778 \uB178\uD2B8\uB9CC \uADF8\uB798\uD504\uC5D0\uC11C \uAC15\uC870",
  verDoneTitle: "Verified\uAC00 \u2705 Done\uC778 \uB178\uD2B8\uB9CC \uADF8\uB798\uD504\uC5D0\uC11C \uAC15\uC870",
  reviewing: (n) => `\uAC80\uC218 \uC911 ${n}`,
  reviewMeter: (noun, total, done, doing, u) => `${noun} ${total}${u} \uC911 ${done}${u} \uAC80\uC218, ${doing}${u} \uAC80\uC218 \uC911`,
  domainReviewed: (name, total, done, u) => `${name}: ${total}${u} \uC911 ${done}${u} \uAC80\uC218`,
  choresTitle: "\uC790\uB3D9 \uC791\uC5C5",
  failedCount: (n) => `\uC2E4\uD328 ${n}`,
  allOk: "\uBAA8\uB450 \uC815\uC0C1",
  itemCount: (n) => `\xB7 ${n}\uAC1C`,
  noRecord: "\uAE30\uB85D \uC5C6\uC74C",
  centerView: "\uAC00\uC6B4\uB370 \uBCF4\uAE30",
  viewWiki: "\uB17C\uBB38 \uC704\uD0A4",
  viewBoard: "\uBCF4\uB4DC",
  viewMedia: "\uBBF8\uB514\uC5B4",
  mostLinked: "\uC5F0\uACB0\uC774 \uAC00\uC7A5 \uB9CE\uC740 \uB178\uD2B8",
  pinned: "\uACE0\uC815\uB428 \xB7 \uBE48 \uACF3\uC744 \uB204\uB974\uBA74 \uD480\uB9BC",
  graphTitle: "\uC9C0\uC2DD \uADF8\uB798\uD504",
  graphCounts: (notes, links) => `\uB178\uD2B8 ${notes} \xB7 \uB9C1\uD06C ${links} \xB7 `,
  changedToday: (n) => `\uC624\uB298 ${n}\uAC1C \uBC14\uB01C`,
  findInGraph: "\uADF8\uB798\uD504\uC5D0\uC11C \uB178\uD2B8 \uCC3E\uAE30",
  findNote: "\uB178\uD2B8 \uCC3E\uAE30",
  hitCount: (n) => `${n}\uAC1C`,
  hitsLabel: "\uCC3E\uC740 \uB178\uD2B8",
  moreHits: (n) => `\uC678 ${n}\uAC1C \xB7 \uB354 \uC881\uD600 \uCC3E\uAE30`,
  noHits: "\uB9DE\uB294 \uB178\uD2B8 \uC5C6\uC74C",
  zoom: "\uD655\uB300",
  zoomOut: "\uCD95\uC18C",
  zoomIn: "\uD655\uB300",
  fitAll: "\uC804\uCCB4 \uBCF4\uAE30",
  clickToRead: "\uB20C\uB7EC\uC11C \uC77D\uAE30",
  graphHint: "\uB04C\uC5B4\uC11C \uC62E\uAE30\uAE30 \xB7 \uB20C\uB7EC\uC11C \uC77D\uAE30 \xB7 \uD720\uB85C \uD655\uB300",
  links: "\uC5F0\uACB0",
  otherAreas: "\uB2E4\uB978 \uC601\uC5ED",
  editedToday: "\uC624\uB298 \uC218\uC815",
  editedDays: (d) => `${d}\uC77C`,
  editedAgo: "\uC804 \uC218\uC815",
  neighbours: (names, more) => `\uC774\uC6C3 ${names}${more > 0 ? ` \uC678 ${more}` : ""}`,
  areas: "\uC601\uC5ED \uD45C\uC2DC",
  toggleArea: (label) => `${label} \uCF1C\uACE0 \uB044\uAE30`,
  lockedCount: (n) => `${n} \uC7A0\uAE40`,
  byDay: "\uBC14\uB010 \uB0A0\uBCC4 \uBCF4\uAE30",
  byDayTitle: "\uCD5C\uADFC 7\uC77C \uB3D9\uC548 \uBC14\uB010 \uB178\uD2B8\uB97C \uB0A0\uC9DC\uBCC4 \uC0C9\uC73C\uB85C \uBCF4\uAE30",
  dayChanged: "\uBC14\uB010 \uB0A0",
  onlyDay: (day, n) => `${day} \uBC14\uB010 \uB178\uD2B8 ${n}\uAC1C\uB9CC \uBCF4\uAE30`,
  byMark: "\uC77D\uC740 \uC0C1\uD0DC\uBCC4 \uBCF4\uAE30",
  markLabel: "\uC77D\uC740 \uC0C1\uD0DC",
  onlyMark: (key, status, n) => `${key}\uAC00 ${status}\uC778 \uB178\uD2B8 ${n}\uAC1C\uB9CC \uBCF4\uAE30`,
  marks: { "read-done": "\uC77D\uC74C", "read-doing": "\uC77D\uB294 \uC911", "ver-done": "\uAC80\uC218 \uC644\uB8CC", "ver-doing": "\uAC80\uC218 \uC911" },
  enterPassword: "\uBE44\uBC00\uBC88\uD638\uB97C \uC785\uB825\uD558\uC138\uC694.",
  peopleOpen: (left) => `\uC0AC\uB78C \uC5F4\uB9BC \xB7 ${left} \uB4A4 \uC7A0\uAE40`,
  lock: "\uC7A0\uADF8\uAE30",
  peopleLockTitle: "\uC0AC\uB78C \uC601\uC5ED \uBE44\uBC00\uBC88\uD638\uB85C 10\uBD84 \uB3D9\uC548 \uC5FD\uB2C8\uB2E4",
  peopleLocked: "\uC0AC\uB78C \uC7A0\uAE40",
  peoplePassword: "\uC0AC\uB78C \uC601\uC5ED \uBE44\uBC00\uBC88\uD638",
  password: "\uBE44\uBC00\uBC88\uD638",
  open: "\uC5F4\uAE30",
  deleteConfirm: "\uC0AD\uC81C \uD655\uC778",
  deleteQuestion: (title) => `'${title}'\uC744(\uB97C) \uC0AD\uC81C\uD560\uAE4C\uC694? Notion \uD734\uC9C0\uD1B5\uC73C\uB85C \uC62E\uAE30\uBA70, \uBA87 \uCD08 \uB3D9\uC548 \uB418\uB3CC\uB9B4 \uC218 \uC788\uC2B5\uB2C8\uB2E4.`,
  other: "\uAE30\uD0C0",
  editTask: "\uD560 \uC77C \uACE0\uCE58\uAE30",
  title: "\uC81C\uBAA9",
  due: "\uB9C8\uAC10",
  dateOnly: "\uB0A0\uC9DC\uB9CC",
  clear: "\uC9C0\uC6B0\uAE30",
  project: "\uD504\uB85C\uC81D\uD2B8",
  archive: "\uBCF4\uAD00 (\uBCF4\uB4DC\uC5D0\uC11C \uC228\uAE40)",
  boardTitle: "\uBCF4\uB4DC",
  openTasks: "\uC5F4\uB9B0 \uC77C \xB7 Notion Tasks",
  refreshBoard: "\uBCF4\uB4DC \uC0C8\uB85C \uACE0\uCE68",
  taskBoard: "\uD560 \uC77C \uBCF4\uB4DC",
  collapse: "\uC811\uAE30",
  twoWeeks: "2\uC8FC \uBCF4\uAE30",
  addTo: (col) => `${col}\uC5D0 \uCD94\uAC00`,
  addPlaceholder: "+ \uCD94\uAC00",
  openEdit: "\uC5F4\uAE30\xB7\uACE0\uCE58\uAE30",
  moveTo: (col) => `${col}(\uC73C)\uB85C`,
  deleteEllipsis: "\uC0AD\uC81C\u2026",
  unsupportedBlock: (label) => `\uD3B8\uC9D1\uD560 \uC218 \uC5C6\uB294 \uBE14\uB85D \xB7 ${label}`,
  bodySaved: (u, i, d, moved) => `\uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4 \xB7 \uC218\uC815 ${u} \xB7 \uCD94\uAC00 ${i} \xB7 \uC0AD\uC81C ${d}${moved ? " \xB7 \uB9E8 \uC704\uC5D0 \uC4F4 \uC904\uC740 \uCCAB \uBE14\uB85D \uBC14\uB85C \uC544\uB798\uC5D0 \uB4E4\uC5B4\uAC14\uC2B5\uB2C8\uB2E4" : ""}`,
  body: "\uBCF8\uBB38",
  editBody: "\uBCF8\uBB38 \uD3B8\uC9D1",
  saveBody: "\uBCF8\uBB38 \uC800\uC7A5",
  bodyConflict: "Notion\uC5D0\uC11C \uBCF8\uBB38\uC774 \uBC14\uB00C\uC5C8\uC2B5\uB2C8\uB2E4. \uC4F0\uB358 \uB0B4\uC6A9\uC744 \uBCF5\uC0AC\uD574 \uB450\uACE0 \uB2E4\uC2DC \uBD88\uB7EC\uC624\uC138\uC694.",
  bodyHelp: "\uD55C \uC904\uC774 \uBE14\uB85D \uD558\uB098\uC785\uB2C8\uB2E4 \xB7 # \uC81C\uBAA9 \xB7 - \uBAA9\uB85D \xB7 1. \uBC88\uD638 \xB7 - [ ] \uD560 \uC77C \xB7 > \uC778\uC6A9 \xB7 ``` \uCF54\uB4DC \xB7 --- \uAD6C\uBD84\uC120 \xB7 \uC904 \uB05D \\ \uB294 \uAC19\uC740 \uBE14\uB85D\uC5D0\uC11C \uC904\uBC14\uAFC8 \xB7 \u27E6\uD3B8\uC9D1 \uBD88\uAC00\u27E7 \uC904\uC740 \uADF8\uB300\uB85C \uB461\uB2C8\uB2E4.",
  bodyLoading: "\uBCF8\uBB38 \uBD88\uB7EC\uC624\uB294 \uC911\u2026",
  onlyUnsupported: "\uC774 \uD398\uC774\uC9C0\uB294 \uC5EC\uAE30\uC11C \uD3B8\uC9D1\uD560 \uC218 \uC5C6\uB294 \uBE14\uB85D\uB9CC \uC788\uC2B5\uB2C8\uB2E4.",
  bodyEmpty: "\uBCF8\uBB38\uC774 \uBE44\uC5B4 \uC788\uC2B5\uB2C8\uB2E4.",
  savedGbrain: "gbrain\uC5D0 \uC800\uC7A5\uD588\uACE0, gbrain\uC774 \uC800\uC7A5\uD55C \uB0B4\uC6A9\uC744 \uB2E4\uC2DC \uC77D\uC5C8\uC2B5\uB2C8\uB2E4. \uD30C\uC77C \uC0AC\uBCF8\uC740 \uB3D9\uAE30\uD654 \uB4A4\uC5D0 \uBC14\uB01D\uB2C8\uB2E4.",
  readNote: "\uB178\uD2B8 \uC77D\uAE30",
  media: "\uBBF8\uB514\uC5B4",
  wiki: "\uB17C\uBB38 \uC704\uD0A4",
  properties: (n) => `\uC18D\uC131 (${n})`,
  noProperties: "\uC18D\uC131 \uC5C6\uC74C",
  editYaml: "\uC18D\uC131 \uD3B8\uC9D1 (YAML)",
  managedKeys: (keys) => `${keys}: \uC2A4\uD0AC\uC774 \uAD00\uB9AC\uD558\uB294 \uD0A4\uC785\uB2C8\uB2E4. \uBC14\uAFC0 \uC218\uB294 \uC788\uC9C0\uB9CC \uB2E4\uC74C \uAC31\uC2E0 \uB54C \uB2E4\uC2DC \uC4F0\uC77C \uC218 \uC788\uC2B5\uB2C8\uB2E4.`,
  gbrainReformat: "gbrain\uC774 \uC800\uC7A5\uD558\uBA74\uC11C \uD0A4 \uC21C\uC11C\xB7\uB530\uC634\uD45C\xB7\uAE34 \uAC12\uC758 \uC904\uBC14\uAFC8\uC744 \uB2E4\uC2DC \uC815\uB9AC\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
  yamlHelp: "YAML \uADF8\uB300\uB85C \uACE0\uCE69\uB2C8\uB2E4 (\uD0A4: \uAC12). \uC800\uC7A5\uC740 \uC704\uC758 \uC800\uC7A5 \uBC84\uD2BC\uC73C\uB85C, \uBCF8\uBB38\uC744 \uAC19\uC774 \uACE0\uCCE4\uB2E4\uBA74 \uD55C \uBC88\uC5D0 \uC800\uC7A5\uB429\uB2C8\uB2E4.",
  noPropertiesHelp: "\uC774 \uB178\uD2B8\uC5D0\uB294 \uC18D\uC131\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uCD94\uAC00\uB97C \uB204\uB974\uBA74 \uC0C8\uB85C \uB9CC\uB4ED\uB2C8\uB2E4.",
  editBodyLabel: "\uBCF8\uBB38 \uD3B8\uC9D1",
  baseTable: "base \uD45C",
  rowsOf: (shown, total) => `${shown} / ${total}\uAC1C`,
  rows: (n) => `${n}\uAC1C`,
  baseEmpty: "\uC870\uAC74\uC5D0 \uB9DE\uB294 \uB178\uD2B8\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. Obsidian\uC5D0\uC11C\uB3C4 \uBE48 \uD45C\uB85C \uBCF4\uC785\uB2C8\uB2E4.",
  openNoteTitle: "\uB178\uD2B8 \uC5F4\uAE30",
  needsReview: "\uAC80\uD1A0 \uD544\uC694",
  openVideo: "\uC601\uC0C1 \uC5F4\uAE30 \u2197",
  mediaColumns: [{ id: "todo", label: "\uBCFC \uAC83" }, { id: "doing", label: "\uBCF4\uB294 \uC911" }, { id: "done", label: "\uBCF8 \uAC83" }],
  mediaNotes: "\uBBF8\uB514\uC5B4 \uB178\uD2B8",
  mediaCount: (folder) => `\uD3B8 \xB7 ${folder}`,
  refreshMedia: "\uBBF8\uB514\uC5B4 \uC0C8\uB85C \uACE0\uCE68",
  empty: "\uC5C6\uC74C",
  attachment: (name) => `(\uCCA8\uBD80: ${name})`,
  picture: (alt) => `(\uADF8\uB9BC: ${alt})`
};
var TABLES = { en: EN, ko: KO };
var S = EN;
var current = "en";
function setLanguage(l) {
  current = l === "ko" ? "ko" : "en";
  S = TABLES[current];
}
function language() {
  return current;
}

// src/util.ts
var pad2 = (n) => String(n).padStart(2, "0");
var hm = (d) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
var sameDay = (a2, b) => a2.toDateString() === b.toDateString();
var dayDiff = (a2, b) => Math.round(
  (new Date(a2.getFullYear(), a2.getMonth(), a2.getDate()).getTime() - new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()) / 864e5
);
function span(mins) {
  mins = Math.max(0, Math.round(mins));
  return S.span(Math.floor(mins / 60), mins % 60);
}
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
}
function parseTime(value) {
  if (typeof value !== "string" || !value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}
var MONO_TINTS = ["#86aad4", "#86bd9b", "#d4ad6c", "#d2919a", "#aca3d6", "#9aa0a6"];
function monoTint(name) {
  let hash = 0;
  for (const ch of name) hash = hash * 31 + (ch.codePointAt(0) ?? 0) >>> 0;
  return MONO_TINTS[hash % MONO_TINTS.length];
}
function errInfo(e) {
  const raw = String(e?.message ?? e ?? "");
  const pick = (key) => {
    const m2 = new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`).exec(raw);
    if (!m2) return null;
    try {
      return JSON.parse(`"${m2[1]}"`);
    } catch {
      return m2[1] ?? null;
    }
  };
  return { code: pick("code") ?? "", message: pick("message") ?? raw.slice(0, 300) };
}

// src/icons.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var ring = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
var ICONS = {
  claude: { label: "Claude", tint: "#c98a6b", p: "M8 2.8v2.4M8 10.8v2.4M2.8 8h2.4M10.8 8h2.4M4.3 4.3 6 6M10 10l1.7 1.7M11.7 4.3 10 6M6 10l-1.7 1.7" },
  codex: { label: "Codex", tint: "#7fa39a", p: "M8 2.6l4.7 2.7v5.4L8 13.4l-4.7-2.7V5.3zM6.7 6.5 8.4 8 6.7 9.5M9.1 9.6h1.3" },
  gmail: { label: "Mail", tint: "#c9736b", p: "M2.8 4.5h10.4v7H2.8zM3 4.8 8 8.9l5-4.1" },
  gcal: { label: "Calendar", tint: "#6f95c9", p: "M3.2 4.2h9.6v8.4H3.2zM3.2 6.8h9.6M5.7 3v2.2M10.3 3v2.2", f: "M9 8.8h2v2H9z" },
  github: { label: "GitHub", tint: "#9aa0a6", p: `M5 5.7v4.6M11 7.5c0 2.4-6 .9-6 3${ring(5, 4.3, 1.3)}${ring(5, 11.7, 1.3)}${ring(11, 6.1, 1.3)}` },
  hermes: { label: "Hermes automatic jobs", tint: "#8fb1d9", mono: "H" },
  todo: { label: "Tasks", p: "M3.6 8.3l2.9 2.9 6-6.4" },
  study: { label: "Study", p: "M8 4.7C6.6 3.8 4.8 3.6 3 4v7.6c1.8-.4 3.6-.2 5 .7 1.4-.9 3.2-1.1 5-.7V4c-1.8-.4-3.6-.2-5 .7zM8 4.7v7.6" },
  podcast: { label: "Podcast", p: "M3.6 9.6V8a4.4 4.4 0 0 1 8.8 0v1.6M3.6 9.3h1.5v3.2H3.6zM10.9 9.3h1.5v3.2h-1.5z" }
};
function Icon({ name, bad, title }) {
  if (name.startsWith("mono:")) return /* @__PURE__ */ jsx(Monogram, { name: name.slice(5), bad, title });
  const ic = ICONS[name] ?? { label: name, mono: [...name][0] ?? "?" };
  const label = title ?? S.icon[name] ?? ic.label;
  return /* @__PURE__ */ jsx(
    "span",
    {
      "aria-label": label,
      className: `hd-ic${ic.mono ? " hd-ic--mono" : ""}${bad ? " is-bad" : ""}`,
      role: "img",
      style: ic.tint ? { "--ic": ic.tint } : void 0,
      title: label,
      children: ic.mono ?? /* @__PURE__ */ jsxs("svg", { "aria-hidden": "true", viewBox: "0 0 16 16", children: [
        /* @__PURE__ */ jsx("path", { d: ic.p }),
        ic.f ? /* @__PURE__ */ jsx("path", { className: "f", d: ic.f }) : null
      ] })
    }
  );
}
function Monogram({ name, bad, title }) {
  return /* @__PURE__ */ jsx(
    "span",
    {
      "aria-hidden": title ? void 0 : true,
      className: `hd-ic hd-ic--mono${bad ? " is-bad" : ""}`,
      role: title ? "img" : void 0,
      style: { "--ic": monoTint(name) },
      title,
      children: [...name.trim()][0] ?? "?"
    }
  );
}
var LockGlyph = () => /* @__PURE__ */ jsx("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: /* @__PURE__ */ jsx("path", { d: "M4.4 7.3h7.2v5.5H4.4zM5.9 7.3V5.5a2.1 2.1 0 0 1 4.2 0v1.8" }) });

// src/components/common.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function Meter({ segs, max = 100, mark, label, plain, over }) {
  let acc = 0;
  const stops = [];
  for (const seg of segs) {
    const a2 = acc / max * 100;
    const b = (acc + seg.value) / max * 100;
    stops.push(`${seg.color} ${a2}%`, `${seg.color} ${b}%`);
    acc += seg.value;
  }
  stops.push(`var(--hd-tick) ${acc / max * 100}%`, "var(--hd-tick) 100%");
  return /* @__PURE__ */ jsxs2("div", { "aria-label": label, className: `hd-meter${plain ? " hd-meter--plain" : ""}`, role: "img", children: [
    /* @__PURE__ */ jsx2("div", { className: "hd-meter__ticks", style: { background: `linear-gradient(to right, ${stops.join(", ")})` } }),
    over && over.value > 0 ? /* @__PURE__ */ jsx2("i", { className: "hd-meter__over", style: { width: `${Math.min(100, over.value / max * 100)}%`, background: over.color } }) : null,
    mark != null ? /* @__PURE__ */ jsx2("i", { className: "hd-meter__mark", style: { left: `${Math.max(0, Math.min(100, mark))}%` } }) : null
  ] });
}
function PriorityBars({ level, className }) {
  const on = level ? 4 - level : 0;
  return /* @__PURE__ */ jsxs2("svg", { "aria-hidden": "true", className, viewBox: "0 0 12 12", children: [
    /* @__PURE__ */ jsx2("rect", { className: on >= 1 ? "on" : "", height: 3.5, rx: 0.6, width: 2.4, x: 1, y: 7.5 }),
    /* @__PURE__ */ jsx2("rect", { className: on >= 2 ? "on" : "", height: 6.5, rx: 0.6, width: 2.4, x: 4.8, y: 4.5 }),
    /* @__PURE__ */ jsx2("rect", { className: on >= 3 ? "on" : "", height: 9.5, rx: 0.6, width: 2.4, x: 8.6, y: 1.5 })
  ] });
}
var FoldContext = createContext({
  folded: {},
  toggle: () => void 0
});
function Sec({ id, title, meta, className, children }) {
  const { folded, sources, toggle } = useContext(FoldContext);
  const closed = !!folded[id];
  return /* @__PURE__ */ jsxs2("section", { className: `hd-sec${className ? ` ${className}` : ""}${closed ? " is-folded" : ""}`, "data-sec": id, children: [
    /* @__PURE__ */ jsxs2("header", { className: "hd-sec__head", children: [
      /* @__PURE__ */ jsxs2("button", { "aria-controls": `hd-body-${id}`, "aria-expanded": !closed, className: "hd-sec__toggle", onClick: () => toggle(id), type: "button", children: [
        /* @__PURE__ */ jsx2("h2", { children: title }),
        /* @__PURE__ */ jsx2("svg", { "aria-hidden": "true", className: "hd-ui hd-sec__chev", viewBox: "0 0 10 10", children: /* @__PURE__ */ jsx2("path", { d: "M2.5 3.8 5 6.3l2.5-2.5" }) })
      ] }),
      /* @__PURE__ */ jsxs2("span", { className: "hd-sec__meta", children: [
        sources?.get(id)?.map((mark) => /* @__PURE__ */ jsx2(Icon, { bad: mark.bad, name: mark.key, title: mark.title }, mark.key)),
        typeof meta === "string" ? /* @__PURE__ */ jsx2("span", { className: "hd-sec__note", title: meta, children: meta }) : meta
      ] })
    ] }),
    closed ? null : /* @__PURE__ */ jsx2("div", { className: "hd-sec__body", id: `hd-body-${id}`, children })
  ] });
}
function RefreshButton({ label, onRefresh }) {
  const [busy, setBusy] = useState(false);
  return /* @__PURE__ */ jsx2(
    "button",
    {
      "aria-busy": busy,
      "aria-label": S.checkAgainLabel(label),
      className: `hd-iconbtn hd-refresh${busy ? " is-busy" : ""}`,
      disabled: busy,
      onClick: () => {
        setBusy(true);
        void onRefresh().finally(() => setBusy(false));
      },
      title: busy ? S.checkingAgain : S.checkAgain,
      type: "button",
      children: /* @__PURE__ */ jsxs2("svg", { "aria-hidden": "true", className: "hd-ui", viewBox: "0 0 16 16", children: [
        /* @__PURE__ */ jsx2("path", { d: "M13.2 8a5.2 5.2 0 1 1-1.5-3.7" }),
        /* @__PURE__ */ jsx2("path", { d: "M12.2 1.9v2.7H9.5" })
      ] })
    }
  );
}
function Notice({ children, tone }) {
  return /* @__PURE__ */ jsx2("p", { className: `hd-notice${tone ? ` hd-notice--${tone}` : ""}`, children });
}

// src/components/board.tsx
import { useMemo as useMemo2, useState as useState5 } from "react";

// src/graph/view.tsx
import { useEffect, useMemo, useRef, useState as useState2 } from "react";

// node_modules/d3-quadtree/dist/d3-quadtree.mjs
function tree_add(d) {
  const x3 = +this._x.call(null, d), y3 = +this._y.call(null, d);
  return add(this.cover(x3, y3), x3, y3, d);
}
function add(tree, x3, y3, d) {
  if (isNaN(x3) || isNaN(y3)) return tree;
  var parent, node = tree._root, leaf = { data: d }, x0 = tree._x0, y0 = tree._y0, x1 = tree._x1, y1 = tree._y1, xm, ym, xp, yp, right, bottom, i, j;
  if (!node) return tree._root = leaf, tree;
  while (node.length) {
    if (right = x3 >= (xm = (x0 + x1) / 2)) x0 = xm;
    else x1 = xm;
    if (bottom = y3 >= (ym = (y0 + y1) / 2)) y0 = ym;
    else y1 = ym;
    if (parent = node, !(node = node[i = bottom << 1 | right])) return parent[i] = leaf, tree;
  }
  xp = +tree._x.call(null, node.data);
  yp = +tree._y.call(null, node.data);
  if (x3 === xp && y3 === yp) return leaf.next = node, parent ? parent[i] = leaf : tree._root = leaf, tree;
  do {
    parent = parent ? parent[i] = new Array(4) : tree._root = new Array(4);
    if (right = x3 >= (xm = (x0 + x1) / 2)) x0 = xm;
    else x1 = xm;
    if (bottom = y3 >= (ym = (y0 + y1) / 2)) y0 = ym;
    else y1 = ym;
  } while ((i = bottom << 1 | right) === (j = (yp >= ym) << 1 | xp >= xm));
  return parent[j] = node, parent[i] = leaf, tree;
}
function addAll(data) {
  if (!Array.isArray(data)) data = Array.from(data);
  const n = data.length;
  const xz = new Float64Array(n);
  const yz = new Float64Array(n);
  let x0 = Infinity, y0 = x0, x1 = -x0, y1 = x1;
  for (let i = 0, d, x3, y3; i < n; ++i) {
    if (isNaN(x3 = +this._x.call(null, d = data[i])) || isNaN(y3 = +this._y.call(null, d))) {
      xz[i] = NaN;
      continue;
    }
    xz[i] = x3;
    yz[i] = y3;
    if (x3 < x0) x0 = x3;
    if (x3 > x1) x1 = x3;
    if (y3 < y0) y0 = y3;
    if (y3 > y1) y1 = y3;
  }
  if (x0 > x1 || y0 > y1) return this;
  this.cover(x0, y0).cover(x1, y1);
  for (let i = 0; i < n; ++i) {
    add(this, xz[i], yz[i], data[i]);
  }
  return this;
}
function tree_cover(x3, y3) {
  if (isNaN(x3 = +x3) || isNaN(y3 = +y3)) return this;
  var x0 = this._x0, y0 = this._y0, x1 = this._x1, y1 = this._y1;
  if (isNaN(x0)) {
    x1 = (x0 = Math.floor(x3)) + 1;
    y1 = (y0 = Math.floor(y3)) + 1;
  } else {
    var z = x1 - x0 || 1, node = this._root, parent, i;
    while (x0 > x3 || x3 >= x1 || y0 > y3 || y3 >= y1) {
      i = (y3 < y0) << 1 | x3 < x0;
      parent = new Array(4), parent[i] = node, node = parent, z *= 2;
      switch (i) {
        case 0:
          x1 = x0 + z, y1 = y0 + z;
          break;
        case 1:
          x0 = x1 - z, y1 = y0 + z;
          break;
        case 2:
          x1 = x0 + z, y0 = y1 - z;
          break;
        case 3:
          x0 = x1 - z, y0 = y1 - z;
          break;
      }
    }
    if (this._root && this._root.length) this._root = node;
  }
  this._x0 = x0;
  this._y0 = y0;
  this._x1 = x1;
  this._y1 = y1;
  return this;
}
function tree_data() {
  var data = [];
  this.visit(function(node) {
    if (!node.length) do
      data.push(node.data);
    while (node = node.next);
  });
  return data;
}
function tree_extent(_) {
  return arguments.length ? this.cover(+_[0][0], +_[0][1]).cover(+_[1][0], +_[1][1]) : isNaN(this._x0) ? void 0 : [[this._x0, this._y0], [this._x1, this._y1]];
}
function Quad(node, x0, y0, x1, y1) {
  this.node = node;
  this.x0 = x0;
  this.y0 = y0;
  this.x1 = x1;
  this.y1 = y1;
}
function tree_find(x3, y3, radius) {
  var data, x0 = this._x0, y0 = this._y0, x1, y1, x22, y22, x32 = this._x1, y32 = this._y1, quads = [], node = this._root, q, i;
  if (node) quads.push(new Quad(node, x0, y0, x32, y32));
  if (radius == null) radius = Infinity;
  else {
    x0 = x3 - radius, y0 = y3 - radius;
    x32 = x3 + radius, y32 = y3 + radius;
    radius *= radius;
  }
  while (q = quads.pop()) {
    if (!(node = q.node) || (x1 = q.x0) > x32 || (y1 = q.y0) > y32 || (x22 = q.x1) < x0 || (y22 = q.y1) < y0) continue;
    if (node.length) {
      var xm = (x1 + x22) / 2, ym = (y1 + y22) / 2;
      quads.push(
        new Quad(node[3], xm, ym, x22, y22),
        new Quad(node[2], x1, ym, xm, y22),
        new Quad(node[1], xm, y1, x22, ym),
        new Quad(node[0], x1, y1, xm, ym)
      );
      if (i = (y3 >= ym) << 1 | x3 >= xm) {
        q = quads[quads.length - 1];
        quads[quads.length - 1] = quads[quads.length - 1 - i];
        quads[quads.length - 1 - i] = q;
      }
    } else {
      var dx = x3 - +this._x.call(null, node.data), dy = y3 - +this._y.call(null, node.data), d2 = dx * dx + dy * dy;
      if (d2 < radius) {
        var d = Math.sqrt(radius = d2);
        x0 = x3 - d, y0 = y3 - d;
        x32 = x3 + d, y32 = y3 + d;
        data = node.data;
      }
    }
  }
  return data;
}
function tree_remove(d) {
  if (isNaN(x3 = +this._x.call(null, d)) || isNaN(y3 = +this._y.call(null, d))) return this;
  var parent, node = this._root, retainer, previous, next, x0 = this._x0, y0 = this._y0, x1 = this._x1, y1 = this._y1, x3, y3, xm, ym, right, bottom, i, j;
  if (!node) return this;
  if (node.length) while (true) {
    if (right = x3 >= (xm = (x0 + x1) / 2)) x0 = xm;
    else x1 = xm;
    if (bottom = y3 >= (ym = (y0 + y1) / 2)) y0 = ym;
    else y1 = ym;
    if (!(parent = node, node = node[i = bottom << 1 | right])) return this;
    if (!node.length) break;
    if (parent[i + 1 & 3] || parent[i + 2 & 3] || parent[i + 3 & 3]) retainer = parent, j = i;
  }
  while (node.data !== d) if (!(previous = node, node = node.next)) return this;
  if (next = node.next) delete node.next;
  if (previous) return next ? previous.next = next : delete previous.next, this;
  if (!parent) return this._root = next, this;
  next ? parent[i] = next : delete parent[i];
  if ((node = parent[0] || parent[1] || parent[2] || parent[3]) && node === (parent[3] || parent[2] || parent[1] || parent[0]) && !node.length) {
    if (retainer) retainer[j] = node;
    else this._root = node;
  }
  return this;
}
function removeAll(data) {
  for (var i = 0, n = data.length; i < n; ++i) this.remove(data[i]);
  return this;
}
function tree_root() {
  return this._root;
}
function tree_size() {
  var size = 0;
  this.visit(function(node) {
    if (!node.length) do
      ++size;
    while (node = node.next);
  });
  return size;
}
function tree_visit(callback) {
  var quads = [], q, node = this._root, child, x0, y0, x1, y1;
  if (node) quads.push(new Quad(node, this._x0, this._y0, this._x1, this._y1));
  while (q = quads.pop()) {
    if (!callback(node = q.node, x0 = q.x0, y0 = q.y0, x1 = q.x1, y1 = q.y1) && node.length) {
      var xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
      if (child = node[3]) quads.push(new Quad(child, xm, ym, x1, y1));
      if (child = node[2]) quads.push(new Quad(child, x0, ym, xm, y1));
      if (child = node[1]) quads.push(new Quad(child, xm, y0, x1, ym));
      if (child = node[0]) quads.push(new Quad(child, x0, y0, xm, ym));
    }
  }
  return this;
}
function tree_visitAfter(callback) {
  var quads = [], next = [], q;
  if (this._root) quads.push(new Quad(this._root, this._x0, this._y0, this._x1, this._y1));
  while (q = quads.pop()) {
    var node = q.node;
    if (node.length) {
      var child, x0 = q.x0, y0 = q.y0, x1 = q.x1, y1 = q.y1, xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
      if (child = node[0]) quads.push(new Quad(child, x0, y0, xm, ym));
      if (child = node[1]) quads.push(new Quad(child, xm, y0, x1, ym));
      if (child = node[2]) quads.push(new Quad(child, x0, ym, xm, y1));
      if (child = node[3]) quads.push(new Quad(child, xm, ym, x1, y1));
    }
    next.push(q);
  }
  while (q = next.pop()) {
    callback(q.node, q.x0, q.y0, q.x1, q.y1);
  }
  return this;
}
function defaultX(d) {
  return d[0];
}
function tree_x(_) {
  return arguments.length ? (this._x = _, this) : this._x;
}
function defaultY(d) {
  return d[1];
}
function tree_y(_) {
  return arguments.length ? (this._y = _, this) : this._y;
}
function quadtree(nodes, x3, y3) {
  var tree = new Quadtree(x3 == null ? defaultX : x3, y3 == null ? defaultY : y3, NaN, NaN, NaN, NaN);
  return nodes == null ? tree : tree.addAll(nodes);
}
function Quadtree(x3, y3, x0, y0, x1, y1) {
  this._x = x3;
  this._y = y3;
  this._x0 = x0;
  this._y0 = y0;
  this._x1 = x1;
  this._y1 = y1;
  this._root = void 0;
}
function leaf_copy(leaf) {
  var copy = { data: leaf.data }, next = copy;
  while (leaf = leaf.next) next = next.next = { data: leaf.data };
  return copy;
}
var treeProto = quadtree.prototype = Quadtree.prototype;
treeProto.copy = function() {
  var copy = new Quadtree(this._x, this._y, this._x0, this._y0, this._x1, this._y1), node = this._root, nodes, child;
  if (!node) return copy;
  if (!node.length) return copy._root = leaf_copy(node), copy;
  nodes = [{ source: node, target: copy._root = new Array(4) }];
  while (node = nodes.pop()) {
    for (var i = 0; i < 4; ++i) {
      if (child = node.source[i]) {
        if (child.length) nodes.push({ source: child, target: node.target[i] = new Array(4) });
        else node.target[i] = leaf_copy(child);
      }
    }
  }
  return copy;
};
treeProto.add = tree_add;
treeProto.addAll = addAll;
treeProto.cover = tree_cover;
treeProto.data = tree_data;
treeProto.extent = tree_extent;
treeProto.find = tree_find;
treeProto.remove = tree_remove;
treeProto.removeAll = removeAll;
treeProto.root = tree_root;
treeProto.size = tree_size;
treeProto.visit = tree_visit;
treeProto.visitAfter = tree_visitAfter;
treeProto.x = tree_x;
treeProto.y = tree_y;

// node_modules/d3-force/src/constant.js
function constant_default(x3) {
  return function() {
    return x3;
  };
}

// node_modules/d3-force/src/jiggle.js
function jiggle_default(random) {
  return (random() - 0.5) * 1e-6;
}

// node_modules/d3-force/src/collide.js
function x(d) {
  return d.x + d.vx;
}
function y(d) {
  return d.y + d.vy;
}
function collide_default(radius) {
  var nodes, radii, random, strength = 1, iterations = 1;
  if (typeof radius !== "function") radius = constant_default(radius == null ? 1 : +radius);
  function force() {
    var i, n = nodes.length, tree, node, xi, yi, ri, ri2;
    for (var k = 0; k < iterations; ++k) {
      tree = quadtree(nodes, x, y).visitAfter(prepare);
      for (i = 0; i < n; ++i) {
        node = nodes[i];
        ri = radii[node.index], ri2 = ri * ri;
        xi = node.x + node.vx;
        yi = node.y + node.vy;
        tree.visit(apply);
      }
    }
    function apply(quad, x0, y0, x1, y1) {
      var data = quad.data, rj = quad.r, r = ri + rj;
      if (data) {
        if (data.index > node.index) {
          var x3 = xi - data.x - data.vx, y3 = yi - data.y - data.vy, l = x3 * x3 + y3 * y3;
          if (l < r * r) {
            if (x3 === 0) x3 = jiggle_default(random), l += x3 * x3;
            if (y3 === 0) y3 = jiggle_default(random), l += y3 * y3;
            l = (r - (l = Math.sqrt(l))) / l * strength;
            node.vx += (x3 *= l) * (r = (rj *= rj) / (ri2 + rj));
            node.vy += (y3 *= l) * r;
            data.vx -= x3 * (r = 1 - r);
            data.vy -= y3 * r;
          }
        }
        return;
      }
      return x0 > xi + r || x1 < xi - r || y0 > yi + r || y1 < yi - r;
    }
  }
  function prepare(quad) {
    if (quad.data) return quad.r = radii[quad.data.index];
    for (var i = quad.r = 0; i < 4; ++i) {
      if (quad[i] && quad[i].r > quad.r) {
        quad.r = quad[i].r;
      }
    }
  }
  function initialize() {
    if (!nodes) return;
    var i, n = nodes.length, node;
    radii = new Array(n);
    for (i = 0; i < n; ++i) node = nodes[i], radii[node.index] = +radius(node, i, nodes);
  }
  force.initialize = function(_nodes, _random) {
    nodes = _nodes;
    random = _random;
    initialize();
  };
  force.iterations = function(_) {
    return arguments.length ? (iterations = +_, force) : iterations;
  };
  force.strength = function(_) {
    return arguments.length ? (strength = +_, force) : strength;
  };
  force.radius = function(_) {
    return arguments.length ? (radius = typeof _ === "function" ? _ : constant_default(+_), initialize(), force) : radius;
  };
  return force;
}

// node_modules/d3-force/src/link.js
function index(d) {
  return d.index;
}
function find(nodeById, nodeId) {
  var node = nodeById.get(nodeId);
  if (!node) throw new Error("node not found: " + nodeId);
  return node;
}
function link_default(links) {
  var id = index, strength = defaultStrength, strengths, distance = constant_default(30), distances, nodes, count, bias, random, iterations = 1;
  if (links == null) links = [];
  function defaultStrength(link) {
    return 1 / Math.min(count[link.source.index], count[link.target.index]);
  }
  function force(alpha) {
    for (var k = 0, n = links.length; k < iterations; ++k) {
      for (var i = 0, link, source, target, x3, y3, l, b; i < n; ++i) {
        link = links[i], source = link.source, target = link.target;
        x3 = target.x + target.vx - source.x - source.vx || jiggle_default(random);
        y3 = target.y + target.vy - source.y - source.vy || jiggle_default(random);
        l = Math.sqrt(x3 * x3 + y3 * y3);
        l = (l - distances[i]) / l * alpha * strengths[i];
        x3 *= l, y3 *= l;
        target.vx -= x3 * (b = bias[i]);
        target.vy -= y3 * b;
        source.vx += x3 * (b = 1 - b);
        source.vy += y3 * b;
      }
    }
  }
  function initialize() {
    if (!nodes) return;
    var i, n = nodes.length, m2 = links.length, nodeById = new Map(nodes.map((d, i2) => [id(d, i2, nodes), d])), link;
    for (i = 0, count = new Array(n); i < m2; ++i) {
      link = links[i], link.index = i;
      if (typeof link.source !== "object") link.source = find(nodeById, link.source);
      if (typeof link.target !== "object") link.target = find(nodeById, link.target);
      count[link.source.index] = (count[link.source.index] || 0) + 1;
      count[link.target.index] = (count[link.target.index] || 0) + 1;
    }
    for (i = 0, bias = new Array(m2); i < m2; ++i) {
      link = links[i], bias[i] = count[link.source.index] / (count[link.source.index] + count[link.target.index]);
    }
    strengths = new Array(m2), initializeStrength();
    distances = new Array(m2), initializeDistance();
  }
  function initializeStrength() {
    if (!nodes) return;
    for (var i = 0, n = links.length; i < n; ++i) {
      strengths[i] = +strength(links[i], i, links);
    }
  }
  function initializeDistance() {
    if (!nodes) return;
    for (var i = 0, n = links.length; i < n; ++i) {
      distances[i] = +distance(links[i], i, links);
    }
  }
  force.initialize = function(_nodes, _random) {
    nodes = _nodes;
    random = _random;
    initialize();
  };
  force.links = function(_) {
    return arguments.length ? (links = _, initialize(), force) : links;
  };
  force.id = function(_) {
    return arguments.length ? (id = _, force) : id;
  };
  force.iterations = function(_) {
    return arguments.length ? (iterations = +_, force) : iterations;
  };
  force.strength = function(_) {
    return arguments.length ? (strength = typeof _ === "function" ? _ : constant_default(+_), initializeStrength(), force) : strength;
  };
  force.distance = function(_) {
    return arguments.length ? (distance = typeof _ === "function" ? _ : constant_default(+_), initializeDistance(), force) : distance;
  };
  return force;
}

// node_modules/d3-dispatch/dist/d3-dispatch.mjs
var noop = { value: () => {
} };
function dispatch() {
  for (var i = 0, n = arguments.length, _ = {}, t; i < n; ++i) {
    if (!(t = arguments[i] + "") || t in _ || /[\s.]/.test(t)) throw new Error("illegal type: " + t);
    _[t] = [];
  }
  return new Dispatch(_);
}
function Dispatch(_) {
  this._ = _;
}
function parseTypenames(typenames, types) {
  return typenames.trim().split(/^|\s+/).map(function(t) {
    var name = "", i = t.indexOf(".");
    if (i >= 0) name = t.slice(i + 1), t = t.slice(0, i);
    if (t && !types.hasOwnProperty(t)) throw new Error("unknown type: " + t);
    return { type: t, name };
  });
}
Dispatch.prototype = dispatch.prototype = {
  constructor: Dispatch,
  on: function(typename, callback) {
    var _ = this._, T = parseTypenames(typename + "", _), t, i = -1, n = T.length;
    if (arguments.length < 2) {
      while (++i < n) if ((t = (typename = T[i]).type) && (t = get(_[t], typename.name))) return t;
      return;
    }
    if (callback != null && typeof callback !== "function") throw new Error("invalid callback: " + callback);
    while (++i < n) {
      if (t = (typename = T[i]).type) _[t] = set(_[t], typename.name, callback);
      else if (callback == null) for (t in _) _[t] = set(_[t], typename.name, null);
    }
    return this;
  },
  copy: function() {
    var copy = {}, _ = this._;
    for (var t in _) copy[t] = _[t].slice();
    return new Dispatch(copy);
  },
  call: function(type, that) {
    if ((n = arguments.length - 2) > 0) for (var args = new Array(n), i = 0, n, t; i < n; ++i) args[i] = arguments[i + 2];
    if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
    for (t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
  },
  apply: function(type, that, args) {
    if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
    for (var t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
  }
};
function get(type, name) {
  for (var i = 0, n = type.length, c2; i < n; ++i) {
    if ((c2 = type[i]).name === name) {
      return c2.value;
    }
  }
}
function set(type, name, callback) {
  for (var i = 0, n = type.length; i < n; ++i) {
    if (type[i].name === name) {
      type[i] = noop, type = type.slice(0, i).concat(type.slice(i + 1));
      break;
    }
  }
  if (callback != null) type.push({ name, value: callback });
  return type;
}

// node_modules/d3-timer/dist/d3-timer.mjs
var frame = 0;
var timeout$1 = 0;
var interval$1 = 0;
var pokeDelay = 1e3;
var taskHead;
var taskTail;
var clockLast = 0;
var clockNow = 0;
var clockSkew = 0;
var clock = typeof performance === "object" && performance.now ? performance : Date;
var setFrame = typeof window === "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function(f) {
  setTimeout(f, 17);
};
function now() {
  return clockNow || (setFrame(clearNow), clockNow = clock.now() + clockSkew);
}
function clearNow() {
  clockNow = 0;
}
function Timer() {
  this._call = this._time = this._next = null;
}
Timer.prototype = timer.prototype = {
  constructor: Timer,
  restart: function(callback, delay, time) {
    if (typeof callback !== "function") throw new TypeError("callback is not a function");
    time = (time == null ? now() : +time) + (delay == null ? 0 : +delay);
    if (!this._next && taskTail !== this) {
      if (taskTail) taskTail._next = this;
      else taskHead = this;
      taskTail = this;
    }
    this._call = callback;
    this._time = time;
    sleep();
  },
  stop: function() {
    if (this._call) {
      this._call = null;
      this._time = Infinity;
      sleep();
    }
  }
};
function timer(callback, delay, time) {
  var t = new Timer();
  t.restart(callback, delay, time);
  return t;
}
function timerFlush() {
  now();
  ++frame;
  var t = taskHead, e;
  while (t) {
    if ((e = clockNow - t._time) >= 0) t._call.call(void 0, e);
    t = t._next;
  }
  --frame;
}
function wake() {
  clockNow = (clockLast = clock.now()) + clockSkew;
  frame = timeout$1 = 0;
  try {
    timerFlush();
  } finally {
    frame = 0;
    nap();
    clockNow = 0;
  }
}
function poke() {
  var now2 = clock.now(), delay = now2 - clockLast;
  if (delay > pokeDelay) clockSkew -= delay, clockLast = now2;
}
function nap() {
  var t0, t1 = taskHead, t2, time = Infinity;
  while (t1) {
    if (t1._call) {
      if (time > t1._time) time = t1._time;
      t0 = t1, t1 = t1._next;
    } else {
      t2 = t1._next, t1._next = null;
      t1 = t0 ? t0._next = t2 : taskHead = t2;
    }
  }
  taskTail = t0;
  sleep(time);
}
function sleep(time) {
  if (frame) return;
  if (timeout$1) timeout$1 = clearTimeout(timeout$1);
  var delay = time - clockNow;
  if (delay > 24) {
    if (time < Infinity) timeout$1 = setTimeout(wake, Math.ceil(time - clock.now() - clockSkew) + 1);
    if (interval$1) interval$1 = clearInterval(interval$1);
  } else {
    if (!interval$1) clockLast = clock.now(), interval$1 = setInterval(poke, pokeDelay);
    frame = 1, setFrame(wake);
  }
}

// node_modules/d3-force/src/lcg.js
var a = 1664525;
var c = 1013904223;
var m = 4294967296;
function lcg_default() {
  let s = 1;
  return () => (s = (a * s + c) % m) / m;
}

// node_modules/d3-force/src/simulation.js
function x2(d) {
  return d.x;
}
function y2(d) {
  return d.y;
}
var initialRadius = 10;
var initialAngle = Math.PI * (3 - Math.sqrt(5));
function simulation_default(nodes) {
  var simulation, alpha = 1, alphaMin = 1e-3, alphaDecay = 1 - Math.pow(alphaMin, 1 / 300), alphaTarget = 0, velocityDecay = 0.6, forces = /* @__PURE__ */ new Map(), stepper = timer(step), event = dispatch("tick", "end"), random = lcg_default();
  if (nodes == null) nodes = [];
  function step() {
    tick();
    event.call("tick", simulation);
    if (alpha < alphaMin) {
      stepper.stop();
      event.call("end", simulation);
    }
  }
  function tick(iterations) {
    var i, n = nodes.length, node;
    if (iterations === void 0) iterations = 1;
    for (var k = 0; k < iterations; ++k) {
      alpha += (alphaTarget - alpha) * alphaDecay;
      forces.forEach(function(force) {
        force(alpha);
      });
      for (i = 0; i < n; ++i) {
        node = nodes[i];
        if (node.fx == null) node.x += node.vx *= velocityDecay;
        else node.x = node.fx, node.vx = 0;
        if (node.fy == null) node.y += node.vy *= velocityDecay;
        else node.y = node.fy, node.vy = 0;
      }
    }
    return simulation;
  }
  function initializeNodes() {
    for (var i = 0, n = nodes.length, node; i < n; ++i) {
      node = nodes[i], node.index = i;
      if (node.fx != null) node.x = node.fx;
      if (node.fy != null) node.y = node.fy;
      if (isNaN(node.x) || isNaN(node.y)) {
        var radius = initialRadius * Math.sqrt(0.5 + i), angle = i * initialAngle;
        node.x = radius * Math.cos(angle);
        node.y = radius * Math.sin(angle);
      }
      if (isNaN(node.vx) || isNaN(node.vy)) {
        node.vx = node.vy = 0;
      }
    }
  }
  function initializeForce(force) {
    if (force.initialize) force.initialize(nodes, random);
    return force;
  }
  initializeNodes();
  return simulation = {
    tick,
    restart: function() {
      return stepper.restart(step), simulation;
    },
    stop: function() {
      return stepper.stop(), simulation;
    },
    nodes: function(_) {
      return arguments.length ? (nodes = _, initializeNodes(), forces.forEach(initializeForce), simulation) : nodes;
    },
    alpha: function(_) {
      return arguments.length ? (alpha = +_, simulation) : alpha;
    },
    alphaMin: function(_) {
      return arguments.length ? (alphaMin = +_, simulation) : alphaMin;
    },
    alphaDecay: function(_) {
      return arguments.length ? (alphaDecay = +_, simulation) : +alphaDecay;
    },
    alphaTarget: function(_) {
      return arguments.length ? (alphaTarget = +_, simulation) : alphaTarget;
    },
    velocityDecay: function(_) {
      return arguments.length ? (velocityDecay = 1 - _, simulation) : 1 - velocityDecay;
    },
    randomSource: function(_) {
      return arguments.length ? (random = _, forces.forEach(initializeForce), simulation) : random;
    },
    force: function(name, _) {
      return arguments.length > 1 ? (_ == null ? forces.delete(name) : forces.set(name, initializeForce(_)), simulation) : forces.get(name);
    },
    find: function(x3, y3, radius) {
      var i = 0, n = nodes.length, dx, dy, d2, node, closest;
      if (radius == null) radius = Infinity;
      else radius *= radius;
      for (i = 0; i < n; ++i) {
        node = nodes[i];
        dx = x3 - node.x;
        dy = y3 - node.y;
        d2 = dx * dx + dy * dy;
        if (d2 < radius) closest = node, radius = d2;
      }
      return closest;
    },
    on: function(name, _) {
      return arguments.length > 1 ? (event.on(name, _), simulation) : event.on(name);
    }
  };
}

// node_modules/d3-force/src/manyBody.js
function manyBody_default() {
  var nodes, node, random, alpha, strength = constant_default(-30), strengths, distanceMin2 = 1, distanceMax2 = Infinity, theta2 = 0.81;
  function force(_) {
    var i, n = nodes.length, tree = quadtree(nodes, x2, y2).visitAfter(accumulate);
    for (alpha = _, i = 0; i < n; ++i) node = nodes[i], tree.visit(apply);
  }
  function initialize() {
    if (!nodes) return;
    var i, n = nodes.length, node2;
    strengths = new Array(n);
    for (i = 0; i < n; ++i) node2 = nodes[i], strengths[node2.index] = +strength(node2, i, nodes);
  }
  function accumulate(quad) {
    var strength2 = 0, q, c2, weight = 0, x3, y3, i;
    if (quad.length) {
      for (x3 = y3 = i = 0; i < 4; ++i) {
        if ((q = quad[i]) && (c2 = Math.abs(q.value))) {
          strength2 += q.value, weight += c2, x3 += c2 * q.x, y3 += c2 * q.y;
        }
      }
      quad.x = x3 / weight;
      quad.y = y3 / weight;
    } else {
      q = quad;
      q.x = q.data.x;
      q.y = q.data.y;
      do
        strength2 += strengths[q.data.index];
      while (q = q.next);
    }
    quad.value = strength2;
  }
  function apply(quad, x1, _, x22) {
    if (!quad.value) return true;
    var x3 = quad.x - node.x, y3 = quad.y - node.y, w = x22 - x1, l = x3 * x3 + y3 * y3;
    if (w * w / theta2 < l) {
      if (l < distanceMax2) {
        if (x3 === 0) x3 = jiggle_default(random), l += x3 * x3;
        if (y3 === 0) y3 = jiggle_default(random), l += y3 * y3;
        if (l < distanceMin2) l = Math.sqrt(distanceMin2 * l);
        node.vx += x3 * quad.value * alpha / l;
        node.vy += y3 * quad.value * alpha / l;
      }
      return true;
    } else if (quad.length || l >= distanceMax2) return;
    if (quad.data !== node || quad.next) {
      if (x3 === 0) x3 = jiggle_default(random), l += x3 * x3;
      if (y3 === 0) y3 = jiggle_default(random), l += y3 * y3;
      if (l < distanceMin2) l = Math.sqrt(distanceMin2 * l);
    }
    do
      if (quad.data !== node) {
        w = strengths[quad.data.index] * alpha / l;
        node.vx += x3 * w;
        node.vy += y3 * w;
      }
    while (quad = quad.next);
  }
  force.initialize = function(_nodes, _random) {
    nodes = _nodes;
    random = _random;
    initialize();
  };
  force.strength = function(_) {
    return arguments.length ? (strength = typeof _ === "function" ? _ : constant_default(+_), initialize(), force) : strength;
  };
  force.distanceMin = function(_) {
    return arguments.length ? (distanceMin2 = _ * _, force) : Math.sqrt(distanceMin2);
  };
  force.distanceMax = function(_) {
    return arguments.length ? (distanceMax2 = _ * _, force) : Math.sqrt(distanceMax2);
  };
  force.theta = function(_) {
    return arguments.length ? (theta2 = _ * _, force) : Math.sqrt(theta2);
  };
  return force;
}

// node_modules/d3-force/src/x.js
function x_default(x3) {
  var strength = constant_default(0.1), nodes, strengths, xz;
  if (typeof x3 !== "function") x3 = constant_default(x3 == null ? 0 : +x3);
  function force(alpha) {
    for (var i = 0, n = nodes.length, node; i < n; ++i) {
      node = nodes[i], node.vx += (xz[i] - node.x) * strengths[i] * alpha;
    }
  }
  function initialize() {
    if (!nodes) return;
    var i, n = nodes.length;
    strengths = new Array(n);
    xz = new Array(n);
    for (i = 0; i < n; ++i) {
      strengths[i] = isNaN(xz[i] = +x3(nodes[i], i, nodes)) ? 0 : +strength(nodes[i], i, nodes);
    }
  }
  force.initialize = function(_) {
    nodes = _;
    initialize();
  };
  force.strength = function(_) {
    return arguments.length ? (strength = typeof _ === "function" ? _ : constant_default(+_), initialize(), force) : strength;
  };
  force.x = function(_) {
    return arguments.length ? (x3 = typeof _ === "function" ? _ : constant_default(+_), initialize(), force) : x3;
  };
  return force;
}

// node_modules/d3-force/src/y.js
function y_default(y3) {
  var strength = constant_default(0.1), nodes, strengths, yz;
  if (typeof y3 !== "function") y3 = constant_default(y3 == null ? 0 : +y3);
  function force(alpha) {
    for (var i = 0, n = nodes.length, node; i < n; ++i) {
      node = nodes[i], node.vy += (yz[i] - node.y) * strengths[i] * alpha;
    }
  }
  function initialize() {
    if (!nodes) return;
    var i, n = nodes.length;
    strengths = new Array(n);
    yz = new Array(n);
    for (i = 0; i < n; ++i) {
      strengths[i] = isNaN(yz[i] = +y3(nodes[i], i, nodes)) ? 0 : +strength(nodes[i], i, nodes);
    }
  }
  force.initialize = function(_) {
    nodes = _;
    initialize();
  };
  force.strength = function(_) {
    return arguments.length ? (strength = typeof _ === "function" ? _ : constant_default(+_), initialize(), force) : strength;
  };
  force.y = function(_) {
    return arguments.length ? (y3 = typeof _ === "function" ? _ : constant_default(+_), initialize(), force) : y3;
  };
  return force;
}

// src/graph/model.ts
function mulberry32(a2) {
  return () => {
    a2 |= 0;
    a2 = a2 + 1831565813 | 0;
    let t = Math.imul(a2 ^ a2 >>> 15, 1 | a2);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var ANGLES = [-90, -18, 54, 126, 198];
var RING_LIMIT = 24;
var DAY_SPAN = 7;
var midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
function ageInDays(mtime, now2) {
  return Math.max(0, Math.round((midnight(now2) - midnight(new Date(mtime * 1e3))) / 864e5));
}
function buildModel(api, now2) {
  const rnd = mulberry32(20261130);
  const groups = api.groups.map((g, i) => ({ ...g, angle: ANGLES[i % ANGLES.length] }));
  const slot = Object.fromEntries(groups.map((g) => [g.id, g.slot]));
  const nodes = api.nodes.map((n, index2) => ({
    index: index2,
    id: n.id,
    title: n.title,
    group: n.group,
    slot: slot[n.group] ?? "concepts",
    mtime: n.mtime,
    read: n.read,
    verified: n.verified,
    editedToday: sameDay(new Date(n.mtime * 1e3), now2),
    age: ageInDays(n.mtime, now2),
    deg: 0,
    adj: [],
    r: 2,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    a: 1,
    phase: rnd() * 6.283,
    sx: 0,
    sy: 0,
    seat: 0
  }));
  const links = [];
  for (const [i, j] of api.links) {
    const s = nodes[i];
    const t = nodes[j];
    if (!s || !t || s === t || s.adj.includes(t)) continue;
    links.push({ source: s, target: t, cross: s.group !== t.group });
    s.adj.push(t);
    t.adj.push(s);
    s.deg++;
    t.deg++;
  }
  const today = nodes.filter((n) => n.editedToday).sort((a2, b) => b.mtime - a2.mtime);
  for (const n of today.slice(RING_LIMIT)) n.editedToday = false;
  const byAge = Array.from({ length: DAY_SPAN }, (_, d) => nodes.filter((n) => n.age === d).length);
  const by = Object.fromEntries(groups.map((g) => [g.id, []]));
  for (const n of nodes) {
    n.r = 2.1 + Math.sqrt(n.deg) * 0.72;
    (by[n.group] ??= []).push(n);
  }
  return { view: api.view, changedToday: today.length, byAge, groups, nodes, links, by };
}
function searchNodes(nodes, query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return new Set(nodes.filter((n) => n.title.toLowerCase().includes(q) || n.id.toLowerCase().includes(q)));
}
function findByTitle(nodes, title) {
  const t = title.trim().toLowerCase();
  return nodes.find((n) => n.title.toLowerCase() === t) ?? nodes.find((n) => n.id.toLowerCase().endsWith(`/${t}`));
}
var MARKS = [
  { id: "read-done", label: "Read", key: "read", status: "done" },
  { id: "read-doing", label: "Reading", key: "read", status: "doing" },
  { id: "ver-done", label: "Reviewed", key: "verified", status: "done" },
  { id: "ver-doing", label: "In review", key: "verified", status: "doing" }
];
function markNodes(nodes, mark) {
  const m2 = MARKS.find((x3) => x3.id === mark);
  return m2 ? new Set(nodes.filter((n) => n[m2.key] === m2.status)) : null;
}

// src/graph/layout.ts
function makeLayout(model) {
  const N = Math.max(1, model.nodes.length);
  const R = 9.6 * Math.sqrt(N);
  const lobe = {};
  for (const g of model.groups) lobe[g.id] = { x: Math.cos(g.angle * Math.PI / 180) * R, y: Math.sin(g.angle * Math.PI / 180) * R };
  const rnd = mulberry32(7);
  for (const n of model.nodes) {
    const c2 = lobe[n.group] ?? { x: 0, y: 0 };
    const a2 = rnd() * 6.283;
    const d = Math.sqrt(rnd()) * R * 0.45;
    n.x = c2.x + Math.cos(a2) * d;
    n.y = c2.y + Math.sin(a2) * d;
  }
  const sim = simulation_default(model.nodes).force("charge", manyBody_default().strength(-26).distanceMax(170)).force("link", link_default(model.links).distance((l) => l.cross ? 120 : 31).strength((l) => l.cross ? 0.015 : 0.45)).force("x", x_default((n) => lobe[n.group]?.x ?? 0).strength(0.07)).force("y", y_default((n) => lobe[n.group]?.y ?? 0).strength(0.07)).force("collide", collide_default((n) => n.r + 2.5)).velocityDecay(0.45).stop();
  sim.alpha(1);
  for (let i = 0; i < 300; i++) sim.tick();
  const layout = {
    sim,
    extent: { x: 1, y: 1 },
    mid: { x: 0, y: 0 },
    tick(alpha) {
      sim.alpha(alpha);
      sim.tick();
    },
    measure() {
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (const n of model.nodes) {
        x0 = Math.min(x0, n.x);
        x1 = Math.max(x1, n.x);
        y0 = Math.min(y0, n.y);
        y1 = Math.max(y1, n.y);
      }
      if (!Number.isFinite(x0)) {
        x0 = x1 = y0 = y1 = 0;
      }
      layout.extent = { x: (x1 - x0) / 2 + 14, y: (y1 - y0) / 2 + 14 };
      layout.mid = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
    }
  };
  layout.measure();
  return layout;
}

// src/graph/view.tsx
import { Fragment, jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var REDUCED = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function ViewSeg({ view, onView }) {
  return /* @__PURE__ */ jsx3("div", { "aria-label": S.centerView, className: "hd-seg hd-viewseg", role: "group", children: [["brain", "brain"], ["wiki", S.viewWiki], ["board", S.viewBoard], ["media", S.viewMedia]].map(([id, label]) => /* @__PURE__ */ jsx3("button", { "aria-pressed": view === id, onClick: () => onView(id), type: "button", children: label }, id)) });
}
var dayLabel = (d) => d === 0 ? S.today : d === 1 ? S.yesterday : S.daysAgo(d);
var ZOOM_MIN = 0.6;
var ZOOM_MAX = 8;
function zoomAt(v, x3, y3, cx, cy, factor) {
  const z = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v.z * factor));
  const k = z / v.z;
  return { z, px: x3 - cx - (x3 - cx - v.px) * k, py: y3 - cy - (y3 - cy - v.py) * k };
}
function hitList(matches, off) {
  if (!matches) return [];
  return [...matches].filter((n) => !off.includes(n.group)).sort((a2, b) => b.deg - a2.deg || a2.title.localeCompare(b.title));
}
var HIT_SHOW = 50;
function GraphView({ model, loading, error, view, onView, off, onToggleGroup, external, onOpen, theme, mark = null, onMark, lock }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const dock = useRef(null);
  const search = useRef(null);
  const [query, setQuery] = useState2("");
  const [focusNode, setFocusNode] = useState2(null);
  const [pinned, setPinned] = useState2(null);
  const [days, setDays] = useState2(null);
  const [zoom, setZoom] = useState2(1);
  const layout = useMemo(() => model && model.nodes.length ? makeLayout(model) : null, [model]);
  const matches = useMemo(() => model ? searchNodes(model.nodes, query) : null, [model, query]);
  const markCounts = useMemo(() => MARKS.map((m2) => (model?.nodes ?? []).filter((n2) => n2[m2.key] === m2.status).length), [model]);
  const hasMarks = (model?.nodes ?? []).some((n2) => n2.read || n2.verified);
  const marked = useMemo(() => model && hasMarks ? markNodes(model.nodes, mark) : null, [model, hasMarks, mark]);
  const lit = useMemo(() => matches && marked ? new Set([...matches].filter((n2) => marked.has(n2))) : matches ?? marked, [matches, marked]);
  const hits = useMemo(() => hitList(matches ? lit : null, off), [matches, lit, off]);
  const ext = useMemo(() => model && external ? findByTitle(model.nodes, external) ?? null : null, [model, external]);
  const live = useRef({ hover: null, pinned: null, external: null, matches: null, off: /* @__PURE__ */ new Set(), days: null });
  live.current.pinned = pinned;
  live.current.external = ext;
  live.current.matches = lit;
  live.current.off = new Set(off);
  live.current.days = days;
  const repaint = useRef(() => void 0);
  const zoomBy = useRef(() => void 0);
  const peek = (n2) => {
    live.current.hover = n2;
    setFocusNode(n2);
    repaint.current();
  };
  const openHit = (n2) => {
    setPinned(n2);
    onOpen(n2);
  };
  useEffect(() => repaint.current(), [pinned, ext, lit, off, days]);
  useEffect(() => {
    setPinned(null);
    setFocusNode(null);
    setQuery("");
    setZoom(1);
  }, [model]);
  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv || !model || !layout) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const { nodes: nodes2, links, by, groups } = model;
    const hubs = Object.fromEntries(groups.map((g) => [g.id, [...by[g.id] ?? []].sort((a2, b) => b.deg - a2.deg).slice(0, 8)]));
    const st = {
      w: 0,
      h: 0,
      dock: 0,
      rs: 1,
      dpr: 1,
      kx: 1,
      ky: 1,
      shown: null,
      dim: 0,
      drag: null,
      moved: false,
      heat: 0,
      z: 1,
      px: 0,
      py: 0,
      pan: null
    };
    const midY = () => (st.h - st.dock) / 2 + 6;
    let C = {};
    let family = "sans-serif";
    let dark = true;
    const rgba = (c2, a2) => c2 ? `rgba(${c2[0]},${c2[1]},${c2[2]},${a2})` : `rgba(128,128,128,${a2})`;
    const readTheme = () => {
      const probe = document.createElement("i");
      probe.style.display = "none";
      el.append(probe);
      const rgb = (name) => {
        probe.style.color = `var(${name})`;
        return (getComputedStyle(probe).color.match(/[\d.]+/g) ?? ["128", "128", "128"]).slice(0, 3).map(Number);
      };
      C = { bg: rgb("--hd-canvas"), text: rgb("--hd-text"), text2: rgb("--hd-text-2"), text3: rgb("--hd-text-3") };
      for (const s of ["people", "projects", "decisions", "concepts", "papers"]) C[s] = rgb(`--hd-g-${s}`);
      for (let d = 0; d < DAY_SPAN; d++) C[`day${d}`] = rgb(`--hd-day-${d}`);
      probe.remove();
      const hd = el.closest(".hd");
      family = hd ? getComputedStyle(hd).fontFamily : family;
      dark = hd?.dataset.theme !== "light";
    };
    const focus = () => live.current.hover ?? live.current.external ?? live.current.pinned;
    const visible = (n2) => !live.current.off.has(n2.group);
    const overlap = (a2, b) => a2[0] < b[2] && a2[2] > b[0] && a2[1] < b[3] && a2[3] > b[1];
    const fitScale = () => {
      const kx = (st.w / 2 - 56) / layout.extent.x;
      const ky = ((st.h - st.dock) / 2 - 44) / layout.extent.y;
      const k = Math.min(kx, ky);
      st.kx = Math.min(kx, k * 1.6);
      st.ky = Math.min(ky, k * 1.15);
      st.rs = Math.max(nodes2.length > 300 ? 0.45 : 0.62, Math.min(1.2, k || 1));
    };
    const paint = (ts) => {
      const t = REDUCED ? 0 : ts / 1e3;
      const { w, h: H, kx, ky } = st;
      if (!w) return;
      const cx = w / 2 + st.px;
      const cy = midY() + st.py;
      const floor = H - st.dock;
      const rs = st.rs * Math.sqrt(st.z);
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.clearRect(0, 0, w, H);
      if (st.heat > 0.02) {
        layout.tick(st.heat);
        st.heat *= st.drag ? 1 : 0.94;
      }
      for (const n2 of nodes2) {
        const wob = REDUCED || n2 === st.drag ? 0 : 1.1;
        n2.sx = cx + (n2.x - layout.mid.x + Math.sin(t * 0.32 + n2.phase) * wob) * kx * st.z;
        n2.sy = cy + (n2.y - layout.mid.y + Math.cos(t * 0.27 + n2.phase * 1.7) * wob) * ky * st.z;
      }
      const f2 = focus();
      const q = live.current.matches;
      const dp = live.current.days;
      const oneDay = typeof dp === "number" ? dp : null;
      if (f2) st.shown = f2;
      const near2 = st.shown ? /* @__PURE__ */ new Set([st.shown, ...st.shown.adj]) : null;
      const ease = REDUCED ? 1 : 0.16;
      st.dim += ((f2 || q || oneDay !== null ? 1 : 0) - st.dim) * ease;
      if (!f2 && st.dim < 0.02) st.shown = null;
      for (const n2 of nodes2) {
        const target = !visible(n2) ? 0.05 : f2 ? near2.has(n2) ? 1 : 0.14 : q ? q.has(n2) ? 1 : 0.14 : oneDay !== null ? n2.age === oneDay ? 1 : 0.12 : 1;
        n2.a += (target - n2.a) * ease;
      }
      const dim = st.dim;
      const rest = 1 - 0.78 * dim;
      const shown = (l) => visible(l.source) && visible(l.target);
      const placed2 = [];
      const gpos = {};
      ctx.font = `600 12px ${family}`;
      ctx.textBaseline = "middle";
      for (const g of groups) {
        const list = by[g.id] ?? [];
        if (live.current.off.has(g.id) || !list.length) continue;
        let mx = 0;
        let my = 0;
        let far = 0;
        for (const n2 of list) {
          mx += n2.sx;
          my += n2.sy;
        }
        mx /= list.length;
        my /= list.length;
        for (const n2 of list) far = Math.max(far, Math.hypot(n2.sx - mx, n2.sy - my));
        const wash = ctx.createRadialGradient(mx, my, 0, mx, my, far + 26);
        wash.addColorStop(0, rgba(C[g.slot], (dark ? 0.1 : 0.09) * rest));
        wash.addColorStop(0.7, rgba(C[g.slot], (dark ? 0.05 : 0.045) * rest));
        wash.addColorStop(1, rgba(C[g.slot], 0));
        ctx.fillStyle = wash;
        ctx.beginPath();
        ctx.arc(mx, my, far + 26, 0, Math.PI * 2);
        ctx.fill();
        const ux = mx - cx;
        const uy = my - cy;
        const ul = Math.hypot(ux, uy) || 1;
        const tw = ctx.measureText(g.label).width + 22;
        const lx = Math.max(10 + tw / 2, Math.min(w - 10 - tw / 2, mx + ux / ul * (far + 14 + Math.abs(ux / ul) * tw / 2)));
        const ly = Math.max(14, Math.min(floor - 12, my + uy / ul * (far + 18)));
        placed2.push([lx - tw / 2, ly - 9, lx + tw / 2, ly + 9]);
        gpos[g.id] = { lx, ly };
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(C.text3, (dark ? 0.085 : 0.1) * rest);
      ctx.beginPath();
      for (const l of links) {
        if (!l.cross || !shown(l)) continue;
        const mx = (l.source.sx + l.target.sx) / 2;
        const my = (l.source.sy + l.target.sy) / 2;
        ctx.moveTo(l.source.sx, l.source.sy);
        ctx.quadraticCurveTo(mx + (cx - mx) * 0.38, my + (cy - my) * 0.38, l.target.sx, l.target.sy);
      }
      ctx.stroke();
      for (const g of groups) {
        ctx.strokeStyle = rgba(C[g.slot], (dark ? 0.3 : 0.38) * rest);
        ctx.beginPath();
        for (const l of links) {
          if (!l.cross && l.source.group === g.id && shown(l)) {
            ctx.moveTo(l.source.sx, l.source.sy);
            ctx.lineTo(l.target.sx, l.target.sy);
          }
        }
        ctx.stroke();
      }
      if (st.shown && dim > 0.02) {
        ctx.strokeStyle = rgba(C.text, 0.55 * dim);
        ctx.beginPath();
        for (const l of links) {
          if ((l.source === st.shown || l.target === st.shown) && shown(l)) {
            ctx.moveTo(l.source.sx, l.source.sy);
            ctx.lineTo(l.target.sx, l.target.sy);
          }
        }
        ctx.stroke();
      } else if (q && !f2) {
        ctx.strokeStyle = rgba(C.text, 0.4 * dim);
        ctx.beginPath();
        for (const l of links) {
          if (q.has(l.source) && q.has(l.target) && shown(l)) {
            ctx.moveTo(l.source.sx, l.source.sy);
            ctx.lineTo(l.target.sx, l.target.sy);
          }
        }
        ctx.stroke();
      }
      const glow = q && !f2 ? (REDUCED ? 0.8 : 0.65 + 0.35 * Math.sin(t * 2.2)) * dim : 0;
      if (glow > 0.02) {
        for (const n2 of q) {
          if (!visible(n2)) continue;
          const r = n2.r * rs + 13;
          const halo = ctx.createRadialGradient(n2.sx, n2.sy, n2.r * rs * 0.5, n2.sx, n2.sy, r);
          halo.addColorStop(0, rgba(C[n2.slot], 0.7 * glow));
          halo.addColorStop(1, rgba(C[n2.slot], 0));
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(n2.sx, n2.sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (const n2 of nodes2) {
        const r = n2.r * rs * (n2 === f2 ? 1.25 : 1);
        ctx.globalAlpha = n2.a;
        ctx.fillStyle = dp === null ? rgba(C[n2.slot], 1) : n2.age < DAY_SPAN ? rgba(C[`day${n2.age}`], 1) : rgba(C.text3, 0.35);
        ctx.beginPath();
        ctx.arc(n2.sx, n2.sy, r, 0, Math.PI * 2);
        ctx.fill();
        if (r > 2.6) {
          ctx.strokeStyle = rgba(C.bg, 0.9);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      if (glow > 0.02) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = rgba(C.text, 0.85 * dim);
        ctx.lineWidth = 1.25;
        for (const n2 of q) {
          if (!visible(n2)) continue;
          ctx.beginPath();
          ctx.arc(n2.sx, n2.sy, n2.r * rs + 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      const beat = REDUCED ? 0.35 : t / 3.6 % 1;
      ctx.lineWidth = 1;
      for (const n2 of nodes2) {
        if (!n2.editedToday || n2.a <= 0.5) continue;
        ctx.globalAlpha = (1 - beat) * 0.7;
        ctx.strokeStyle = dp === null ? rgba(C[n2.slot], 1) : rgba(C.day0, 1);
        ctx.beginPath();
        ctx.arc(n2.sx, n2.sy, n2.r * rs + 2.5 + beat * 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (f2) {
        ctx.strokeStyle = rgba(C.text, 0.9);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(f2.sx, f2.sy, f2.r * rs * 1.25 + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const g of groups) {
        const p = gpos[g.id];
        if (!p) continue;
        ctx.font = `600 12px ${family}`;
        const count = String(by[g.id]?.length ?? 0);
        const lw = ctx.measureText(g.label).width;
        ctx.lineWidth = 4;
        ctx.lineJoin = "round";
        ctx.strokeStyle = rgba(C.bg, 0.9);
        ctx.globalAlpha = 1 - 0.5 * dim;
        const x0 = p.lx - (lw + 22) / 2;
        ctx.textAlign = "left";
        ctx.strokeText(g.label, x0, p.ly);
        ctx.fillStyle = rgba(C[g.slot], 1);
        ctx.fillText(g.label, x0, p.ly);
        ctx.font = `400 11px ${family}`;
        ctx.strokeText(count, x0 + lw + 5, p.ly);
        ctx.fillStyle = rgba(C.text3, 1);
        ctx.fillText(count, x0 + lw + 5, p.ly);
        ctx.globalAlpha = 1;
      }
      ctx.textAlign = "left";
      ctx.lineJoin = "round";
      const seatFor = (n2, strong, allow) => {
        ctx.font = `${strong ? 600 : 500} ${strong ? 13 : 12}px ${family}`;
        const tw = ctx.measureText(n2.title).width;
        const gap = n2.r * rs + 6;
        const seats = [
          [n2.sx + gap, n2.sy],
          [n2.sx - gap - tw, n2.sy],
          [n2.sx - tw / 2, n2.sy + gap + 8],
          [n2.sx - tw / 2, n2.sy - gap - 8],
          [n2.sx + gap + 8, n2.sy - 15],
          [n2.sx + gap + 8, n2.sy + 15],
          [n2.sx - gap - 8 - tw, n2.sy - 15],
          [n2.sx - gap - 8 - tw, n2.sy + 15]
        ];
        let best = null;
        seats.forEach(([x3, y3], i) => {
          const box = [x3 - 3, y3 - 9, x3 + tw + 3, y3 + 9];
          if (box[0] < 6 || box[2] > w - 6 || box[1] < 6 || box[3] > floor - 4) return;
          if (placed2.some((b) => overlap(box, b))) return;
          let hits2 = 0;
          for (const o of nodes2) if (o !== n2 && o.a > 0.5 && o.sx + o.r > box[0] && o.sx - o.r < box[2] && o.sy + o.r > box[1] && o.sy - o.r < box[3]) hits2++;
          if (hits2 > allow) return;
          const cost = hits2 * 2 + i * 0.2 - (n2.seat === i + 1 ? 1.5 : 0);
          if (!best || cost < best.cost) best = { x: x3, y: y3, box, cost, i: i + 1 };
        });
        if (!best && strong) best = { x: seats[0][0], y: seats[0][1], box: [seats[0][0] - 3, n2.sy - 9, seats[0][0] + tw + 3, n2.sy + 9], cost: 0, i: 1 };
        if (best) n2.seat = best.i;
        return best;
      };
      const kept = /* @__PURE__ */ new Set();
      const write = (n2, seat, strong) => {
        placed2.push(seat.box);
        kept.add(n2);
        ctx.font = `${strong ? 600 : 500} ${strong ? 13 : 12}px ${family}`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = rgba(C.bg, 0.92);
        ctx.strokeText(n2.title, seat.x, seat.y);
        ctx.fillStyle = strong ? rgba(C.text, 1) : rgba(C.text2, 1);
        ctx.fillText(n2.title, seat.x, seat.y);
      };
      if (f2) {
        const s = seatFor(f2, true, 99);
        if (s) write(f2, s, true);
        for (const n2 of [...f2.adj].filter(visible).sort((a2, b) => b.deg - a2.deg).slice(0, 10)) {
          const seat = seatFor(n2, false, 1);
          if (seat) write(n2, seat, false);
        }
      } else if (q) {
        for (const n2 of [...q].filter(visible).sort((a2, b) => b.deg - a2.deg).slice(0, Math.round(14 * st.z))) {
          const seat = seatFor(n2, false, 1);
          if (seat) write(n2, seat, false);
        }
      } else if (st.z > 1.4) {
        const onScreen = nodes2.filter((n2) => visible(n2) && n2.sx > 0 && n2.sx < w && n2.sy > 0 && n2.sy < floor);
        for (const n2 of onScreen.sort((a2, b) => b.deg - a2.deg).slice(0, 80)) {
          const seat = seatFor(n2, false, 0);
          if (seat) write(n2, seat, false);
        }
      } else {
        for (const g of groups) {
          if (live.current.off.has(g.id)) continue;
          let count = 0;
          const order = [...hubs[g.id] ?? []].sort((a2, b) => Number(b.seat > 0) - Number(a2.seat > 0));
          for (const n2 of order) {
            if (count === 2) break;
            const seat = seatFor(n2, false, n2.seat ? 1 : 0);
            if (seat) {
              write(n2, seat, false);
              count++;
            }
          }
        }
      }
      for (const n2 of nodes2) if (!kept.has(n2)) n2.seat = 0;
    };
    let raf = 0;
    const request = () => {
      if (!raf) raf = requestAnimationFrame(frame2);
    };
    const frame2 = (ts) => {
      raf = 0;
      paint(ts);
      if ((!REDUCED || st.heat > 0.02 || st.dim > 0.02) && !document.hidden) request();
    };
    repaint.current = request;
    const resize = () => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      st.w = r.width;
      st.h = r.height;
      st.dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(r.width * st.dpr);
      cv.height = Math.round(r.height * st.dpr);
      st.dock = dock.current?.offsetHeight ?? 66;
      fitScale();
      paint(performance.now());
      request();
    };
    readTheme();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const onVis = () => !document.hidden && request();
    document.addEventListener("visibilitychange", onVis);
    const local = (e) => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const hit = (x3, y3) => {
      let best = null;
      let bd = 14 * 14;
      for (const n2 of nodes2) {
        if (!visible(n2)) continue;
        const d = (n2.sx - x3) ** 2 + (n2.sy - y3) ** 2;
        if (d < bd) {
          bd = d;
          best = n2;
        }
      }
      return best;
    };
    const move2 = (e) => {
      const [x3, y3] = local(e);
      if (st.pan) {
        if (Math.hypot(x3 - st.pan.x, y3 - st.pan.y) > 3) st.moved = true;
        st.px = st.pan.px + x3 - st.pan.x;
        st.py = st.pan.py + y3 - st.pan.y;
        request();
        return;
      }
      if (st.drag) {
        st.moved = true;
        st.drag.fx = (x3 - st.w / 2 - st.px) / (st.kx * st.z) + layout.mid.x;
        st.drag.fy = (y3 - midY() - st.py) / (st.ky * st.z) + layout.mid.y;
        st.drag.x = st.drag.fx;
        st.drag.y = st.drag.fy;
        st.heat = 0.3;
        request();
        return;
      }
      const n2 = hit(x3, y3);
      if (n2 !== live.current.hover) {
        live.current.hover = n2;
        cv.style.cursor = n2 ? "pointer" : "default";
        setFocusNode(n2);
        request();
      }
    };
    const down = (e) => {
      const [x3, y3] = local(e);
      const n2 = hit(x3, y3);
      st.moved = false;
      if (n2) st.drag = n2;
      else {
        st.pan = { x: x3, y: y3, px: st.px, py: st.py };
        cv.style.cursor = "grabbing";
      }
      cv.setPointerCapture(e.pointerId);
    };
    const up = () => {
      const d = st.drag;
      if (d) {
        d.fx = null;
        d.fy = null;
        if (!st.moved) {
          setPinned(d);
          onOpen(d);
        }
      }
      if (st.pan) {
        if (!st.moved) setPinned(null);
        cv.style.cursor = "default";
      }
      st.drag = null;
      st.pan = null;
      request();
    };
    const setView = (v) => {
      st.z = v.z;
      st.px = v.px;
      st.py = v.py;
      setZoom(v.z);
      request();
    };
    const wheel = (e) => {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      setView(zoomAt(st, e.clientX - r.left, e.clientY - r.top, st.w / 2, midY(), Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 15e-4))));
    };
    zoomBy.current = (factor) => setView(factor === null ? { z: 1, px: 0, py: 0 } : zoomAt(st, st.w / 2, midY(), st.w / 2, midY(), factor));
    const leave = () => {
      if (!st.drag && live.current.hover) {
        live.current.hover = null;
        setFocusNode(null);
        request();
      }
    };
    cv.addEventListener("pointermove", move2);
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointerleave", leave);
    cv.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cv.removeEventListener("wheel", wheel);
      zoomBy.current = () => void 0;
      ro.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
      cv.removeEventListener("pointermove", move2);
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointerleave", leave);
      repaint.current = () => void 0;
    };
  }, [model, layout, theme, onOpen]);
  useEffect(() => {
    const onKey = (e) => {
      const tag = (document.activeElement?.tagName ?? "").toUpperCase();
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(tag) && !document.activeElement?.isContentEditable) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const nodes = model?.nodes ?? [];
  const top = useMemo(() => [...nodes].sort((a2, b) => b.deg - a2.deg)[0] ?? null, [nodes]);
  const f = focusNode ?? ext ?? pinned;
  const n = f ?? top;
  const group = model?.groups.find((g) => g.id === n?.group);
  const note = !f ? S.mostLinked : pinned === f && !focusNode ? S.pinned : "";
  const edited = n ? n.age : 0;
  const near = n ? [...n.adj].sort((a2, b) => b.deg - a2.deg).slice(0, 4).map((a2) => a2.title) : [];
  return /* @__PURE__ */ jsxs3("section", { "aria-label": S.graphTitle, className: "hd-graph", ref: root, children: [
    /* @__PURE__ */ jsx3("canvas", { "aria-hidden": "true", ref: canvas }),
    /* @__PURE__ */ jsxs3("div", { className: "hd-hud hd-hud--title", children: [
      /* @__PURE__ */ jsxs3("div", { className: "hd-hud__row", children: [
        /* @__PURE__ */ jsx3("h2", { children: S.graphTitle }),
        /* @__PURE__ */ jsx3(ViewSeg, { onView, view })
      ] }),
      /* @__PURE__ */ jsxs3("p", { children: [
        loading ? S.loading : error ? error : S.graphCounts(nodes.length, model?.links.length ?? 0),
        !loading && !error ? /* @__PURE__ */ jsx3("b", { children: S.changedToday(model?.changedToday ?? 0) }) : null
      ] }),
      model && !loading && !error ? /* @__PURE__ */ jsx3(DayStrip, { byAge: model.byAge, days, onDays: setDays }) : null,
      model && !loading && !error && hasMarks && onMark ? /* @__PURE__ */ jsx3(MarkStrip, { counts: markCounts, mark, onMark }) : null
    ] }),
    /* @__PURE__ */ jsxs3("div", { className: "hd-hud hd-hud--search", children: [
      /* @__PURE__ */ jsxs3("label", { className: "hd-search", children: [
        /* @__PURE__ */ jsxs3("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: [
          /* @__PURE__ */ jsx3("circle", { cx: "7", cy: "7", r: "4.3" }),
          /* @__PURE__ */ jsx3("path", { d: "m10.3 10.3 3.2 3.2" })
        ] }),
        /* @__PURE__ */ jsx3(
          "input",
          {
            "aria-label": S.findInGraph,
            autoComplete: "off",
            onChange: (e) => setQuery(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Escape") {
                setQuery("");
                e.currentTarget.blur();
              } else if (e.key === "Enter" && hits.length) {
                openHit(hits[0]);
              }
            },
            placeholder: S.findNote,
            ref: search,
            spellCheck: false,
            type: "search",
            value: query
          }
        ),
        /* @__PURE__ */ jsx3("output", { children: matches ? S.hitCount(hits.length) : /* @__PURE__ */ jsx3("span", { className: "hd-kbd", children: "/" }) })
      ] }),
      matches ? hits.length ? /* @__PURE__ */ jsxs3("ul", { "aria-label": S.hitsLabel, className: "hd-hits", children: [
        hits.slice(0, HIT_SHOW).map((n2) => /* @__PURE__ */ jsx3("li", { children: /* @__PURE__ */ jsxs3(
          "button",
          {
            onBlur: () => peek(null),
            onClick: () => openHit(n2),
            onFocus: () => peek(n2),
            onMouseEnter: () => peek(n2),
            onMouseLeave: () => peek(null),
            style: { "--gc": `var(--hd-g-${n2.slot})` },
            title: n2.id,
            type: "button",
            children: [
              /* @__PURE__ */ jsx3("i", {}),
              /* @__PURE__ */ jsx3("span", { children: n2.title })
            ]
          }
        ) }, n2.id)),
        hits.length > HIT_SHOW ? /* @__PURE__ */ jsx3("li", { className: "hd-hits__more", children: S.moreHits(hits.length - HIT_SHOW) }) : null
      ] }) : /* @__PURE__ */ jsx3("p", { className: "hd-hits__more", children: S.noHits }) : null
    ] }),
    /* @__PURE__ */ jsxs3("div", { "aria-label": S.zoom, className: "hd-hud hd-hud--zoom", role: "group", children: [
      /* @__PURE__ */ jsx3("button", { "aria-label": S.zoomOut, onClick: () => zoomBy.current(1 / 1.4), type: "button", children: "\u2212" }),
      /* @__PURE__ */ jsx3("button", { onClick: () => zoomBy.current(null), title: S.fitAll, type: "button", children: `${Math.round(zoom * 100)}%` }),
      /* @__PURE__ */ jsx3("button", { "aria-label": S.zoomIn, onClick: () => zoomBy.current(1.4), type: "button", children: "+" })
    ] }),
    lock ? /* @__PURE__ */ jsx3("div", { className: "hd-hud hd-hud--lock", children: lock }) : null,
    /* @__PURE__ */ jsxs3("div", { className: "hd-hud hd-hud--dock", ref: dock, children: [
      /* @__PURE__ */ jsx3("div", { "aria-live": "polite", className: "hd-focus__head", children: n ? /* @__PURE__ */ jsxs3(Fragment, { children: [
        /* @__PURE__ */ jsxs3("span", { className: "hd-focus__kind", style: { "--gc": `var(--hd-g-${n.slot})` }, children: [
          /* @__PURE__ */ jsx3("i", {}),
          group?.label
        ] }),
        /* @__PURE__ */ jsx3("button", { className: "hd-focus__name", onClick: () => onOpen(n), title: S.clickToRead, type: "button", children: n.title }),
        /* @__PURE__ */ jsx3("span", { className: "hd-focus__state", children: note })
      ] }) : null }),
      /* @__PURE__ */ jsx3("div", { className: "hd-hint", children: S.graphHint }),
      /* @__PURE__ */ jsx3("div", { className: "hd-focus__facts", children: n ? /* @__PURE__ */ jsxs3(Fragment, { children: [
        /* @__PURE__ */ jsxs3("span", { children: [
          /* @__PURE__ */ jsx3("b", { children: n.deg }),
          S.links
        ] }),
        /* @__PURE__ */ jsxs3("span", { children: [
          /* @__PURE__ */ jsx3("b", { children: n.adj.filter((a2) => a2.group !== n.group).length }),
          S.otherAreas
        ] }),
        /* @__PURE__ */ jsx3("span", { children: n.age === 0 ? S.editedToday : /* @__PURE__ */ jsxs3(Fragment, { children: [
          /* @__PURE__ */ jsx3("b", { children: S.editedDays(edited) }),
          S.editedAgo
        ] }) }),
        /* @__PURE__ */ jsx3("span", { className: "hd-focus__near", children: S.neighbours(near.join(" \xB7 "), n.adj.length - 4) })
      ] }) : null }),
      /* @__PURE__ */ jsx3("div", { "aria-label": S.areas, className: "hd-legend", role: "group", children: (model?.groups ?? []).map((g) => /* @__PURE__ */ jsxs3(
        "button",
        {
          "aria-pressed": !off.includes(g.id),
          className: "hd-legend__btn",
          onClick: () => onToggleGroup(g.id),
          style: { "--gc": `var(--hd-g-${g.slot})` },
          title: S.toggleArea(g.label),
          type: "button",
          children: [
            /* @__PURE__ */ jsx3("i", {}),
            /* @__PURE__ */ jsx3("span", { children: g.label }),
            /* @__PURE__ */ jsx3("span", { children: g.locked ? S.lockedCount(g.count) : model?.by[g.id]?.length ?? 0 })
          ]
        },
        g.id
      )) })
    ] })
  ] });
}
function DayStrip({ byAge, days, onDays }) {
  return /* @__PURE__ */ jsxs3("div", { "aria-label": S.byDay, className: "hd-days", role: "group", children: [
    /* @__PURE__ */ jsx3("button", { "aria-pressed": days !== null, className: "hd-days__all", onClick: () => onDays(days === null ? "all" : null), title: S.byDayTitle, type: "button", children: S.dayChanged }),
    days !== null ? byAge.map((count, d) => /* @__PURE__ */ jsxs3(
      "button",
      {
        "aria-pressed": days === d,
        className: "hd-days__chip",
        disabled: !count,
        onClick: () => onDays(days === d ? "all" : d),
        style: { "--gc": `var(--hd-day-${d})` },
        title: S.onlyDay(dayLabel(d), count),
        type: "button",
        children: [
          /* @__PURE__ */ jsx3("i", {}),
          /* @__PURE__ */ jsx3("span", { children: dayLabel(d) }),
          /* @__PURE__ */ jsx3("span", { children: count })
        ]
      },
      d
    )) : null
  ] });
}
function MarkStrip({ counts, mark, onMark }) {
  return /* @__PURE__ */ jsxs3("div", { "aria-label": S.byMark, className: "hd-days hd-marks", role: "group", children: [
    /* @__PURE__ */ jsx3("span", { className: "hd-marks__label", children: S.markLabel }),
    MARKS.map((m2, i) => /* @__PURE__ */ jsxs3(
      "button",
      {
        "aria-pressed": mark === m2.id,
        className: "hd-days__chip",
        disabled: !counts[i],
        onClick: () => onMark(mark === m2.id ? null : m2.id),
        style: { "--gc": m2.status === "done" ? "var(--hd-ok)" : "var(--hd-accent)" },
        title: S.onlyMark(m2.key === "read" ? "Reading-Status" : "Verified", m2.status === "done" ? "\u2705 Done" : "\u25B6\uFE0F In progress", counts[i] ?? 0),
        type: "button",
        children: [
          /* @__PURE__ */ jsx3("i", {}),
          /* @__PURE__ */ jsx3("span", { children: S.marks[m2.id] ?? m2.label }),
          /* @__PURE__ */ jsx3("span", { children: counts[i] })
        ]
      },
      m2.id
    ))
  ] });
}

// src/model.ts
function events(cal) {
  const out = [];
  for (const e of cal?.events ?? []) {
    const start = parseTime(e.start);
    const end = parseTime(e.end);
    if (!start || !end) continue;
    out.push({
      title: e.title,
      start,
      end,
      allDay: !!e.all_day,
      detail: [e.location, e.calendar].filter(Boolean).join(" \xB7 "),
      src: "gcal",
      done: !!e.done
    });
  }
  return out.sort((a2, b) => a2.start.getTime() - b.start.getTime());
}
var WINDOW_H = { "5\uC2DC\uAC04": 5, \uC138\uC158: 5, \uC8FC\uAC04: 168, "30\uC77C": 720 };
function usageRows(section) {
  return (section?.items ?? []).map((it) => {
    const last = it.title.split(" \xB7 ").pop() ?? "";
    return {
      title: it.title,
      src: /claude/i.test(it.title) ? "claude" : /codex/i.test(it.title) ? "codex" : "hermes",
      progress: typeof it.progress === "number" ? it.progress : null,
      reset: parseTime(it.time),
      windowH: WINDOW_H[last] ?? null,
      detail: it.detail ?? ""
    };
  });
}
function ddays(section) {
  const dated = [];
  const undated = [];
  for (const it of section?.items ?? []) {
    const m2 = /D-(\d+)/.exec(it.title);
    if (!m2) {
      undated.push(it);
      continue;
    }
    const [head, rest = ""] = it.title.split(/:\s*/, 2);
    const when = rest.split(" \xB7 ")[0] ?? "";
    dated.push({ title: (head ?? it.title).trim(), days: Number(m2[1]), when: /D-\d+/.test(when) ? "" : when.trim() });
  }
  dated.sort((a2, b) => a2.days - b.days);
  return { dated, undated };
}
function studyBlocks(section) {
  const blocks = [];
  for (const it of section?.items ?? []) {
    const m2 = /^\d+\.\s*(.+?)(?:\s*\((\d+\s*분)\))?$/.exec(it.title);
    if (m2) blocks.push({ title: m2[1] ?? it.title, minutes: m2[2]?.replace(/\s/g, "") ?? "", lines: [] });
    else if (blocks.length) blocks[blocks.length - 1].lines.push(it.title);
    else blocks.push({ title: it.title, minutes: "", lines: [] });
  }
  return blocks;
}
function podcastNext(section) {
  const items = section?.items ?? [];
  const next = items.find((i) => i.badge === "\uB2E4\uC74C") ?? items[0];
  if (!next) return null;
  return { title: next.title.replace(/^다음:\s*/, ""), detail: (next.detail ?? "").split(" \xB7 ")[0] ?? "" };
}
function papers(section) {
  const [head, ...recent] = section?.items ?? [];
  const m2 = head && /(\d+)\s*\/\s*(\d+)/.exec(head.title);
  if (!head || !m2) return null;
  const num = (label) => Number(new RegExp(`${label}\\s*(\\d+)`).exec(head.detail ?? "")?.[1] ?? 0);
  return {
    done: Number(m2[1]),
    goal: Number(m2[2]),
    pending: num("\uB300\uAE30"),
    claimed: num("\uC9C4\uD589 \uC911"),
    failed: num("\uC2E4\uD328"),
    onDemand: num("\uD544\uC694\uD560 \uB54C"),
    read: num("\uC77D\uC74C"),
    recent
  };
}
function concepts(section) {
  const [head, ...recent] = section?.items ?? [];
  const m2 = head && /(\d+)\s*\/\s*(\d+)/.exec(head.title);
  if (!head || !m2) return null;
  const domains = (head.detail ?? "").split(" \xB7 ").flatMap((part) => {
    const d = /^(.+?)\s+(\d+)\/(\d+)$/.exec(part.trim());
    return d ? [{ name: d[1], done: Number(d[2]), total: Number(d[3]) }] : [];
  });
  const doing = Number(/(?:진행|검수) 중\s*(\d+)/.exec(head.detail ?? "")?.[1] ?? 0);
  return { done: Number(m2[1]), doing, total: Number(m2[2]), domains, recent };
}
var choreIcon = (title) => /메일|outlook|gmail/i.test(title) ? "gmail" : "hermes";
var SECTION_ICON = {
  schedule: "gcal",
  week: "gcal",
  dday: "gcal",
  mail: "gmail",
  chores: "hermes",
  usage: "claude",
  study: "study",
  podcast: "podcast"
};
function sourceMarks(today) {
  const out = /* @__PURE__ */ new Map();
  const combined = /* @__PURE__ */ new Map([["study", "schedule"], ["podcast", "schedule"]]);
  if (!today) return out;
  for (const id of today.order) {
    const s = today.sections[id];
    if (!s) continue;
    const key = SECTION_ICON[id] ?? `mono:${s.title}`;
    const bad = s.status !== "ok";
    const panel = combined.get(id) ?? id;
    const marks = out.get(panel) ?? [];
    marks.push({ key, bad, title: `${s.title} \xB7 ${bad ? s.error ?? s.status : S.ok}` });
    out.set(panel, marks);
  }
  return out;
}
function todayAxis(evs, todos, usage, now2) {
  const rows = evs.filter((e) => !e.allDay && sameDay(e.start, now2)).map((e) => ({ kind: "event", title: e.title, time: e.start, end: e.end, detail: e.detail, src: e.src, done: e.done }));
  for (const t of todos) {
    const due = parseTime(t.due);
    if (!t.done && due && t.due_has_time !== false && sameDay(due, now2)) rows.push({ kind: "mark", label: S.due, title: t.title, time: due, src: "todo" });
  }
  for (const u of usage) if (u.reset && sameDay(u.reset, now2)) rows.push({ kind: "mark", label: S.reset, title: u.title, time: u.reset, src: u.src });
  return rows.sort((a2, b) => a2.time.getTime() - b.time.getTime() || (a2.kind === "event" ? -1 : 1));
}
function dueText(due, done, now2, hasTime = true) {
  const day = dayDiff(due, now2);
  const clock2 = hasTime ? ` ${hm(due)}` : "";
  const base = day === 0 ? hasTime ? hm(due) : S.today : day === 1 ? `${S.tomorrow}${clock2}` : day === -1 ? `${S.yesterday}${clock2}` : `${S.shortDate(due)}${clock2}`;
  const at = hasTime ? due : new Date(due.getFullYear(), due.getMonth(), due.getDate() + 1);
  const mins = (at.getTime() - now2.getTime()) / 6e4;
  if (done) return { text: base, cls: "" };
  if (mins < 0) return { text: S.overdue(base), cls: "is-over" };
  return { text: base, cls: mins <= 120 ? "is-soon" : "" };
}
function whenText(d, now2) {
  const diff = dayDiff(d, now2);
  if (diff === 0) return hm(d);
  if (diff === -1) return `${S.yesterday} ${hm(d)}`;
  if (diff > 0 && diff < 7) return `${S.days[d.getDay()]} ${hm(d)}`;
  return `${S.shortDate(d)} ${hm(d)}`;
}
function statusKey(status) {
  const k = (status ?? "").trim().toLowerCase();
  return { inbox: "inbox", "next action": "next", "not started": "todo", "in progress": "doing", completed: "done", done: "done" }[k] ?? "other";
}

// src/runtime.ts
var PLUGIN_ID = "hermes-dashboard";
var memory = /* @__PURE__ */ new Map();
var rt = {
  rest: () => Promise.reject(new Error("not registered")),
  storage: {
    get: (key, fallback) => memory.has(key) ? memory.get(key) : fallback,
    set: (key, value) => void memory.set(key, value),
    remove: (key) => void memory.delete(key)
  },
  openExternal: () => void 0
};
function setRuntime(next) {
  Object.assign(rt, next);
}

// src/components/right.tsx
import { useState as useState3 } from "react";
import { Fragment as Fragment2, jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
function PrioritySeg({ name, value, onChange }) {
  return /* @__PURE__ */ jsx4("div", { "aria-label": S.priority, className: "hd-priseg", role: "radiogroup", children: [1, 2, 3].map((p) => /* @__PURE__ */ jsxs4("label", { children: [
    /* @__PURE__ */ jsx4("input", { checked: p === value, name, onChange: () => onChange(p), onClick: () => p === value && onChange(null), type: "radio", value: p }),
    /* @__PURE__ */ jsx4(PriorityBars, { className: `p${p}`, level: p }),
    S.pri[p]
  ] }, p)) });
}
function focusTasks(items, now2) {
  const end = new Date(now2.getFullYear(), now2.getMonth(), now2.getDate() + 1);
  return items.filter((t) => !t.done && (parseTime(t.due) && parseTime(t.due) < end || t.status === "In progress")).sort((a2, b) => (parseTime(a2.due)?.getTime() ?? Infinity) - (parseTime(b.due)?.getTime() ?? Infinity) || (a2.priority ?? 4) - (b.priority ?? 4));
}
function TodoList({ connected, notice, items, now: now2, api, error, onOpenBoard }) {
  const [text, setText] = useState3("");
  const boardLink = /* @__PURE__ */ jsx4("button", { className: "hd-link", onClick: onOpenBoard, type: "button", children: S.openBoard });
  if (!connected || error) {
    return /* @__PURE__ */ jsx4(Sec, { className: "hd-todo", id: "todo", meta: /* @__PURE__ */ jsxs4(Fragment2, { children: [
      /* @__PURE__ */ jsx4("span", { className: "hd-badge", children: connected ? S.error : S.notConnected }),
      boardLink
    ] }), title: S.tasksTitle, children: /* @__PURE__ */ jsx4("p", { className: "hd-todo__empty", children: error ?? notice ?? S.notionNotConnected }) });
  }
  const shown = focusTasks(items, now2);
  const open = items.filter((t) => !t.done).length;
  const submit = (e) => {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    setText("");
    void api.add(title, { status: "Inbox" });
  };
  return /* @__PURE__ */ jsxs4(Sec, { className: "hd-todo", id: "todo", meta: /* @__PURE__ */ jsxs4(Fragment2, { children: [
    /* @__PURE__ */ jsx4("b", { children: `${shown.length}/${open}` }),
    S.focusNow,
    boardLink
  ] }), title: S.tasksTitle, children: [
    /* @__PURE__ */ jsx4("form", { className: `hd-todo__add${text ? " has-text" : ""}`, onSubmit: submit, children: /* @__PURE__ */ jsxs4("div", { className: "hd-todo__addrow", children: [
      /* @__PURE__ */ jsx4("span", { "aria-hidden": "true", className: "hd-todo__plus", children: "+" }),
      /* @__PURE__ */ jsx4("input", { "aria-label": S.newTask, autoComplete: "off", onChange: (e) => setText(e.target.value), placeholder: S.addTask, type: "text", value: text }),
      /* @__PURE__ */ jsx4("span", { "aria-hidden": "true", className: "hd-kbd", children: "Enter" })
    ] }) }),
    shown.length ? /* @__PURE__ */ jsx4("ul", { children: shown.map((t) => {
      const d = parseTime(t.due);
      const dt = d ? dueText(d, t.done, now2, t.due_has_time) : null;
      return /* @__PURE__ */ jsxs4("li", { className: "hd-todo__item", children: [
        /* @__PURE__ */ jsx4("button", { "aria-checked": false, "aria-label": S.markDone(t.title), className: "hd-check", onClick: () => void api.update(t.id, { done: true }), role: "checkbox", type: "button", children: /* @__PURE__ */ jsx4("svg", { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1.8, viewBox: "0 0 10 10", children: /* @__PURE__ */ jsx4("path", { d: "M2 5.2 4.2 7.4 8 2.8" }) }) }),
        /* @__PURE__ */ jsxs4("button", { className: "hd-todo__text", onClick: onOpenBoard, title: S.openOnBoard(t.status), type: "button", children: [
          /* @__PURE__ */ jsx4("i", { "aria-label": t.status, className: `hd-st hd-st--${statusKey(t.status)}`, role: "img" }),
          t.title
        ] }),
        dt ? /* @__PURE__ */ jsx4("span", { className: `hd-todo__due ${dt.cls}`, children: dt.text }) : /* @__PURE__ */ jsx4("span", { className: "hd-todo__due", children: t.status === "In progress" ? S.inProgress : "" }),
        /* @__PURE__ */ jsx4("span", { className: `hd-pri hd-pri--${t.priority ?? 0}`, title: S.priorityOf(t.priority ? S.pri[t.priority] : S.none), children: /* @__PURE__ */ jsx4(PriorityBars, { level: t.priority }) }),
        /* @__PURE__ */ jsx4("span", {})
      ] }, t.id);
    }) }) : /* @__PURE__ */ jsx4("p", { className: "hd-todo__empty", children: S.nothingDue })
  ] });
}
function MailList({ section, now: now2 }) {
  const items = section?.items ?? [];
  const none = items.length === 1 && !items[0].detail && /없음$/.test(items[0].title);
  return /* @__PURE__ */ jsxs4(Sec, { className: "hd-mail", id: "mail", meta: /* @__PURE__ */ jsx4("b", { children: S.mailCount(none ? 0 : section?.total ?? items.length) }), title: section?.title ?? S.mailTitle, children: [
    none || !items.length ? /* @__PURE__ */ jsx4("p", { className: "hd-note hd-empty", children: items[0]?.title ?? S.noMail }) : /* @__PURE__ */ jsx4("ul", { children: items.map((it, i) => {
      const t = parseTime(it.time);
      return /* @__PURE__ */ jsxs4("li", { className: "hd-row", children: [
        /* @__PURE__ */ jsx4(Monogram, { name: it.detail || it.title }),
        /* @__PURE__ */ jsxs4("div", { className: "hd-row__main", children: [
          /* @__PURE__ */ jsx4("div", { className: "hd-row__title", title: it.title, children: it.title }),
          it.detail ? /* @__PURE__ */ jsx4("div", { className: "hd-row__detail", children: it.detail }) : null
        ] }),
        /* @__PURE__ */ jsx4("time", { className: "hd-row__time", children: t ? whenText(t, now2) : "" })
      ] }, i);
    }) }),
    section?.note ? /* @__PURE__ */ jsx4("p", { className: "hd-note hd-foot", children: section.note }) : null,
    section?.error ? /* @__PURE__ */ jsx4(Notice, { tone: "bad", children: section.error }) : null
  ] });
}
function GenericSection({ section, now: now2 }) {
  return /* @__PURE__ */ jsxs4(Sec, { id: section.id, meta: section.total ? /* @__PURE__ */ jsx4("b", { children: section.total }) : null, title: section.title, children: [
    /* @__PURE__ */ jsx4("ul", { children: section.items.map((it, i) => {
      const t = parseTime(it.time);
      return /* @__PURE__ */ jsxs4("li", { className: "hd-row hd-row--generic", children: [
        /* @__PURE__ */ jsxs4("div", { className: "hd-row__main", children: [
          /* @__PURE__ */ jsxs4("div", { className: "hd-row__title", title: it.title, children: [
            it.title,
            " ",
            it.badge ? /* @__PURE__ */ jsx4("span", { className: `hd-badge${it.tone === "bad" ? " hd-badge--bad" : ""}`, children: it.badge }) : null
          ] }),
          it.detail ? /* @__PURE__ */ jsx4("div", { className: "hd-row__detail", children: it.detail }) : null
        ] }),
        /* @__PURE__ */ jsx4("time", { className: "hd-row__time", children: t ? `${it.time_label ? `${it.time_label} ` : ""}${whenText(t, now2)}` : "" })
      ] }, i);
    }) }),
    section.note ? /* @__PURE__ */ jsx4("p", { className: "hd-note hd-foot", children: section.note }) : null,
    section.error ? /* @__PURE__ */ jsx4(Notice, { tone: "bad", children: section.error }) : null
  ] });
}

// src/components/task-body.tsx
import { useCallback, useEffect as useEffect2, useState as useState4 } from "react";
import { Fragment as Fragment3, jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
function groupBlocks(blocks) {
  const out = [];
  for (const b of blocks) {
    const kind = b.type === "bulleted_list_item" ? "ul" : b.type === "numbered_list_item" ? "ol" : null;
    const last = out[out.length - 1];
    if (kind && last && "list" in last && last.list === kind) last.items.push(b);
    else if (kind) out.push({ list: kind, items: [b] });
    else out.push(b);
  }
  return out;
}
function Block({ b }) {
  const kids = b.children?.length ? /* @__PURE__ */ jsx5("div", { className: "hd-tbody__kids", children: /* @__PURE__ */ jsx5(Blocks, { blocks: b.children }) }) : null;
  switch (b.type) {
    case "heading_1":
      return /* @__PURE__ */ jsx5("h3", { className: "hd-tbody__h1", children: b.text });
    case "heading_2":
      return /* @__PURE__ */ jsx5("h4", { className: "hd-tbody__h2", children: b.text });
    case "heading_3":
      return /* @__PURE__ */ jsx5("h5", { className: "hd-tbody__h3", children: b.text });
    case "to_do":
      return /* @__PURE__ */ jsxs5("p", { className: `hd-tbody__todo${b.checked ? " is-done" : ""}`, children: [
        /* @__PURE__ */ jsx5("span", { "aria-hidden": "true", children: b.checked ? "\u2611" : "\u2610" }),
        b.text,
        kids
      ] });
    case "quote":
      return /* @__PURE__ */ jsxs5("blockquote", { children: [
        b.text,
        kids
      ] });
    case "code":
      return /* @__PURE__ */ jsx5("pre", { className: "hd-tbody__code", title: b.language ?? void 0, children: b.text });
    case "divider":
      return /* @__PURE__ */ jsx5("hr", {});
    case "callout":
      return /* @__PURE__ */ jsxs5("div", { className: "hd-tbody__callout", children: [
        /* @__PURE__ */ jsx5("span", { "aria-hidden": "true", children: b.icon ?? "\u{1F4A1}" }),
        /* @__PURE__ */ jsxs5("div", { children: [
          b.text,
          kids
        ] })
      ] });
    case "toggle":
      return /* @__PURE__ */ jsxs5("details", { className: "hd-tbody__toggle", children: [
        /* @__PURE__ */ jsx5("summary", { children: b.text }),
        kids
      ] });
    case "unsupported":
      return /* @__PURE__ */ jsx5("p", { className: "hd-tbody__ro", children: S.unsupportedBlock(b.label ?? "") });
    default:
      return /* @__PURE__ */ jsxs5("p", { children: [
        b.text || " ",
        kids
      ] });
  }
}
function Blocks({ blocks }) {
  return /* @__PURE__ */ jsx5(Fragment3, { children: groupBlocks(blocks).map(
    (g, i) => "list" in g ? g.list === "ul" ? /* @__PURE__ */ jsx5("ul", { children: g.items.map((b) => /* @__PURE__ */ jsxs5("li", { children: [
      b.text,
      b.children?.length ? /* @__PURE__ */ jsx5(Blocks, { blocks: b.children }) : null
    ] }, b.id)) }, i) : /* @__PURE__ */ jsx5("ol", { children: g.items.map((b) => /* @__PURE__ */ jsxs5("li", { children: [
      b.text,
      b.children?.length ? /* @__PURE__ */ jsx5(Blocks, { blocks: b.children }) : null
    ] }, b.id)) }, i) : /* @__PURE__ */ jsx5(Block, { b: g }, g.id)
  ) });
}
function TaskBody({ taskId, pageUrl }) {
  const [body, setBody] = useState4(null);
  const [error, setError] = useState4("");
  const [draft, setDraft] = useState4(null);
  const [busy, setBusy] = useState4(false);
  const [note, setNote] = useState4("");
  const [conflict, setConflict] = useState4(false);
  const load = useCallback(async () => {
    setError("");
    try {
      setBody(await rt.rest(`/todos/${encodeURIComponent(taskId)}/body`));
    } catch (e) {
      setError(errInfo(e).message);
    }
  }, [taskId]);
  useEffect2(() => {
    setBody(null);
    setDraft(null);
    void load();
  }, [load]);
  const save = async () => {
    if (draft == null || !body) return;
    setBusy(true);
    setError("");
    try {
      const r = await rt.rest(`/todos/${encodeURIComponent(taskId)}/body`, { method: "PUT", body: { base: body.text, text: draft } });
      setBody(r);
      setDraft(null);
      setConflict(false);
      const c2 = r.changes;
      setNote(c2 ? S.bodySaved(c2.updated, c2.inserted, c2.deleted, !!r.top_moved) : S.saved);
    } catch (e) {
      const info = errInfo(e);
      if (info.code === "conflict") setConflict(true);
      else setError(info.message);
    } finally {
      setBusy(false);
    }
  };
  const link = pageUrl ? /* @__PURE__ */ jsx5("a", { className: "hd-link", href: pageUrl, onClick: (e) => {
    e.preventDefault();
    rt.openExternal(pageUrl);
  }, children: S.openInNotion }) : null;
  return /* @__PURE__ */ jsxs5("section", { "aria-label": S.body, className: "hd-tbody", children: [
    /* @__PURE__ */ jsxs5("header", { className: "hd-tbody__head", children: [
      /* @__PURE__ */ jsx5("span", { children: S.body }),
      body && draft == null && body.editable ? /* @__PURE__ */ jsx5("button", { className: "hd-btn hd-btn--quiet", onClick: () => {
        setDraft(body.text);
        setNote("");
      }, type: "button", children: S.editBody }) : null,
      draft != null ? /* @__PURE__ */ jsxs5(Fragment3, { children: [
        /* @__PURE__ */ jsx5("button", { className: "hd-btn hd-btn--quiet", disabled: busy, onClick: () => {
          setDraft(null);
          setConflict(false);
        }, type: "button", children: S.cancel }),
        /* @__PURE__ */ jsx5("button", { className: "hd-btn", disabled: busy || draft === body?.text, onClick: () => void save(), type: "button", children: S.saveBody })
      ] }) : null,
      link
    ] }),
    conflict ? /* @__PURE__ */ jsxs5("div", { className: "hd-reader__conflict", role: "alert", children: [
      /* @__PURE__ */ jsx5("span", { children: S.bodyConflict }),
      /* @__PURE__ */ jsx5("button", { className: "hd-btn hd-btn--quiet", onClick: () => {
        setDraft(null);
        setConflict(false);
        void load();
      }, type: "button", children: S.reload })
    ] }) : null,
    error ? /* @__PURE__ */ jsx5("p", { className: "hd-notice hd-notice--bad", children: error }) : null,
    note && draft == null ? /* @__PURE__ */ jsx5("p", { className: "hd-note", children: note }) : null,
    draft != null ? /* @__PURE__ */ jsxs5(Fragment3, { children: [
      /* @__PURE__ */ jsx5("textarea", { "aria-label": S.editBodyLabel, className: "hd-tbody__edit", onChange: (e) => setDraft(e.target.value), spellCheck: false, value: draft }),
      /* @__PURE__ */ jsx5("p", { className: "hd-note", children: S.bodyHelp })
    ] }) : !body ? !error ? /* @__PURE__ */ jsx5("p", { className: "hd-note", children: S.bodyLoading }) : null : body.blocks.length ? /* @__PURE__ */ jsxs5("div", { className: "hd-tbody__view", children: [
      body.only_unsupported ? /* @__PURE__ */ jsxs5("p", { className: "hd-note", children: [
        S.onlyUnsupported,
        " ",
        link
      ] }) : null,
      /* @__PURE__ */ jsx5(Blocks, { blocks: body.blocks })
    ] }) : /* @__PURE__ */ jsx5("p", { className: "hd-note", children: S.bodyEmpty })
  ] });
}

// src/components/board.tsx
import { Fragment as Fragment4, jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
var DONE = "Completed";
function toNotionDate(local, dateOnly) {
  if (!local) return null;
  if (dateOnly) return local.slice(0, 10);
  const d = new Date(local);
  if (Number.isNaN(d.getTime())) return null;
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  return `${local.length === 16 ? `${local}:00` : local}${sign}${pad2(Math.floor(Math.abs(off) / 60))}:${pad2(Math.abs(off) % 60)}`;
}
function fromNotionDate(value) {
  if (!value) return { local: "", dateOnly: false };
  if (value.length <= 10) return { local: `${value}T09:00`, dateOnly: true };
  const d = parseTime(value);
  if (!d) return { local: "", dateOnly: false };
  return { local: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${hm(d)}`, dateOnly: false };
}
function ordered(cards, order) {
  if (!order?.length) return cards;
  const pos = new Map(order.map((id, i) => [id, i]));
  return [...cards].sort((a2, b) => (pos.get(a2.id) ?? 1e9) - (pos.get(b.id) ?? 1e9));
}
function Card({ t, project, now: now2, onOpen, onDragStart, onMenu }) {
  const d = parseTime(t.due);
  const due = d ? dueText(d, t.done, now2, t.due_has_time) : null;
  return /* @__PURE__ */ jsx6(
    "li",
    {
      className: `hd-card hd-card--st hd-st-edge--${statusKey(t.status)}${t.done ? " is-done" : ""}`,
      "data-id": t.id,
      draggable: true,
      onContextMenu: (e) => {
        e.preventDefault();
        onMenu(e.clientX, e.clientY);
      },
      onDragStart,
      onKeyDown: (e) => {
        if (e.key === "Delete" || e.shiftKey && e.key === "F10") {
          const r = e.currentTarget.getBoundingClientRect();
          onMenu(r.left + 12, r.top + 12);
        }
      },
      children: /* @__PURE__ */ jsxs6("button", { className: "hd-card__main", onClick: onOpen, type: "button", children: [
        /* @__PURE__ */ jsx6("span", { className: "hd-card__title", children: t.title }),
        /* @__PURE__ */ jsxs6("span", { className: "hd-card__meta", children: [
          /* @__PURE__ */ jsx6("span", { className: `hd-pri hd-pri--${t.priority ?? 0}`, title: S.priorityOf(t.priority ? S.pri[t.priority] : S.none), children: /* @__PURE__ */ jsx6(PriorityBars, { level: t.priority }) }),
          due ? /* @__PURE__ */ jsx6("span", { className: `hd-todo__due ${due.cls}`, children: due.text }) : null,
          project ? /* @__PURE__ */ jsxs6("span", { className: "hd-chip", title: `${project.name}${project.area ? ` \xB7 ${project.area}` : ""}`, children: [
            /* @__PURE__ */ jsx6(Monogram, { name: project.area || project.name }),
            /* @__PURE__ */ jsx6("span", { children: project.name })
          ] }) : null
        ] })
      ] })
    }
  );
}
function ConfirmDelete({ title, onYes, onNo }) {
  return /* @__PURE__ */ jsxs6("div", { className: "hd-confirm", role: "alertdialog", "aria-label": S.deleteConfirm, children: [
    /* @__PURE__ */ jsx6("span", { children: S.deleteQuestion(title) }),
    /* @__PURE__ */ jsx6("button", { className: "hd-btn hd-btn--quiet", onClick: onNo, type: "button", children: S.cancel }),
    /* @__PURE__ */ jsx6("button", { autoFocus: true, className: "hd-btn hd-btn--danger-solid", onClick: onYes, type: "button", children: S.delete })
  ] });
}
function EditCard({ t, projects, api, onClose }) {
  const [confirming, setConfirming] = useState5(false);
  const init = fromNotionDate(t.due);
  const [title, setTitle] = useState5(t.title);
  const [pri, setPri] = useState5(t.priority);
  const [due, setDue] = useState5(init.local);
  const [dateOnly, setDateOnly] = useState5(init.dateOnly);
  const [project, setProject] = useState5(t.project_ids?.[0] ?? "");
  const [archived, setArchived] = useState5(false);
  const areas = useMemo2(() => {
    const m2 = /* @__PURE__ */ new Map();
    for (const p of projects) {
      const k = p.area || S.other;
      m2.set(k, [...m2.get(k) ?? [], p]);
    }
    return [...m2.entries()];
  }, [projects]);
  const submit = (e) => {
    e.preventDefault();
    const changes = {};
    if (title.trim() && title.trim() !== t.title) changes.title = title.trim();
    if (pri !== t.priority) changes.priority = pri;
    const nd = toNotionDate(due, dateOnly);
    if (nd !== toNotionDate(init.local, init.dateOnly)) changes.due = nd;
    if ((project || null) !== (t.project_ids?.[0] ?? null)) changes.project = project || null;
    if (archived) changes.archived = true;
    onClose();
    if (Object.keys(changes).length) void api.update(t.id, changes);
  };
  return /* @__PURE__ */ jsx6("div", { className: "hd-modal", onClick: (e) => e.target === e.currentTarget && onClose(), onKeyDown: (e) => e.key === "Escape" && onClose(), role: "presentation", children: /* @__PURE__ */ jsxs6("form", { "aria-label": S.editTask, className: "hd-modal__box hd-modal__box--wide hd-todo", onSubmit: submit, role: "dialog", children: [
    /* @__PURE__ */ jsxs6("div", { className: "hd-modal__status", children: [
      /* @__PURE__ */ jsx6("i", { className: `hd-st hd-st--${statusKey(t.status)}` }),
      t.status
    ] }),
    /* @__PURE__ */ jsx6("input", { "aria-label": S.title, autoFocus: true, className: "hd-input", onChange: (e) => setTitle(e.target.value), value: title }),
    /* @__PURE__ */ jsxs6("div", { className: "hd-modal__row", children: [
      /* @__PURE__ */ jsx6("span", { children: S.priority }),
      /* @__PURE__ */ jsx6(PrioritySeg, { name: "boardpri", onChange: setPri, value: pri })
    ] }),
    /* @__PURE__ */ jsxs6("div", { className: "hd-modal__row", children: [
      /* @__PURE__ */ jsx6("span", { children: S.due }),
      /* @__PURE__ */ jsx6("input", { "aria-label": S.due, onChange: (e) => setDue(e.target.value), type: "datetime-local", value: due }),
      /* @__PURE__ */ jsxs6("label", { className: "hd-check-label", children: [
        /* @__PURE__ */ jsx6("input", { checked: dateOnly, onChange: (e) => setDateOnly(e.target.checked), type: "checkbox" }),
        S.dateOnly
      ] }),
      due ? /* @__PURE__ */ jsx6("button", { className: "hd-btn hd-btn--quiet", onClick: () => setDue(""), type: "button", children: S.clear }) : null
    ] }),
    /* @__PURE__ */ jsxs6("div", { className: "hd-modal__row", children: [
      /* @__PURE__ */ jsx6("span", { children: S.project }),
      /* @__PURE__ */ jsxs6("select", { "aria-label": S.project, className: "hd-select", onChange: (e) => setProject(e.target.value), value: project, children: [
        /* @__PURE__ */ jsx6("option", { value: "", children: S.none }),
        areas.map(([area, list]) => /* @__PURE__ */ jsx6("optgroup", { label: area, children: list.map((p) => /* @__PURE__ */ jsx6("option", { value: p.id, children: p.name }, p.id)) }, area))
      ] })
    ] }),
    /* @__PURE__ */ jsxs6("div", { className: "hd-modal__row", children: [
      /* @__PURE__ */ jsxs6("label", { className: "hd-check-label", children: [
        /* @__PURE__ */ jsx6("input", { checked: archived, onChange: (e) => setArchived(e.target.checked), type: "checkbox" }),
        S.archive
      ] }),
      t.page_url ? /* @__PURE__ */ jsx6("button", { className: "hd-link", onClick: () => rt.openExternal(t.page_url), type: "button", children: S.openInNotion }) : null
    ] }),
    /* @__PURE__ */ jsx6(TaskBody, { pageUrl: t.page_url, taskId: t.id }),
    confirming ? /* @__PURE__ */ jsx6(ConfirmDelete, { onNo: () => setConfirming(false), onYes: () => {
      onClose();
      void api.remove(t.id, t.title);
    }, title: t.title }) : null,
    /* @__PURE__ */ jsxs6("div", { className: "hd-modal__actions", children: [
      /* @__PURE__ */ jsx6("button", { className: "hd-btn hd-btn--danger", onClick: () => setConfirming(true), type: "button", children: S.delete }),
      /* @__PURE__ */ jsx6("button", { className: "hd-btn hd-btn--quiet", onClick: onClose, type: "button", children: S.close }),
      /* @__PURE__ */ jsx6("button", { className: "hd-btn", type: "submit", children: S.save })
    ] })
  ] }) });
}
function Board({ data, loading, now: now2, api, view, onView, onRefresh }) {
  const [order, setOrder] = useState5({});
  const [editing, setEditing] = useState5(null);
  const [adding, setAdding] = useState5("");
  const [showDone, setShowDone] = useState5(false);
  const [over, setOver] = useState5(null);
  const [menu, setMenu] = useState5(null);
  const [confirmId, setConfirmId] = useState5(null);
  const items = data?.items ?? [];
  const columns = data?.columns?.length ? data.columns : ["Inbox", "Next Action", "Not started", "In progress", DONE];
  const projects = new Map((data?.projects ?? []).map((p) => [p.id, p]));
  const byCol = (c2) => ordered(items.filter((t) => t.status === c2), order[c2]);
  const editingTask = items.find((t) => t.id === editing);
  const drop = (col, e) => {
    e.preventDefault();
    setOver(null);
    const id = e.dataTransfer.getData("text/hd-task");
    const task = items.find((t) => t.id === id);
    if (!task) return;
    const beforeId = e.target.closest("[data-id]")?.getAttribute("data-id");
    if (task.status !== col) {
      void api.update(id, { status: col });
      return;
    }
    const ids = byCol(col).map((t) => t.id).filter((x3) => x3 !== id);
    const at = beforeId && beforeId !== id ? ids.indexOf(beforeId) : ids.length;
    ids.splice(at < 0 ? ids.length : at, 0, id);
    setOrder({ ...order, [col]: ids });
  };
  const header = /* @__PURE__ */ jsxs6("div", { className: "hd-board__head", children: [
    /* @__PURE__ */ jsx6("h2", { children: S.boardTitle }),
    /* @__PURE__ */ jsx6(ViewSeg, { onView, view }),
    /* @__PURE__ */ jsx6("span", { className: "hd-sec__meta", children: data?.connected ? /* @__PURE__ */ jsxs6(Fragment4, { children: [
      /* @__PURE__ */ jsx6("b", { children: items.filter((t) => !t.done).length }),
      S.openTasks
    ] }) : null }),
    /* @__PURE__ */ jsx6("button", { "aria-label": S.refreshBoard, className: "hd-iconbtn", onClick: onRefresh, title: S.refresh, type: "button", children: /* @__PURE__ */ jsxs6("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: [
      /* @__PURE__ */ jsx6("path", { d: "M13.2 8a5.2 5.2 0 1 1-1.5-3.7" }),
      /* @__PURE__ */ jsx6("path", { d: "M12.2 1.9v2.7H9.5" })
    ] }) })
  ] });
  if (!data?.connected || data.error) {
    return /* @__PURE__ */ jsxs6("section", { "aria-label": S.taskBoard, className: "hd-board", children: [
      header,
      /* @__PURE__ */ jsx6("div", { className: "hd-board__empty", children: loading ? /* @__PURE__ */ jsx6("p", { className: "hd-note", children: S.loading }) : /* @__PURE__ */ jsx6(Notice, { children: data?.error ?? data?.notice ?? S.notionNotConnected }) })
    ] });
  }
  return /* @__PURE__ */ jsxs6("section", { "aria-label": S.taskBoard, className: "hd-board", children: [
    header,
    /* @__PURE__ */ jsx6("div", { className: "hd-board__cols", children: columns.map((col) => {
      const cards = byCol(col);
      const folded = col === DONE && !showDone;
      return /* @__PURE__ */ jsxs6(
        "div",
        {
          className: `hd-col-b${over === col ? " is-over" : ""}`,
          onDragLeave: (e) => e.currentTarget === e.target && setOver(null),
          onDragOver: (e) => {
            e.preventDefault();
            setOver(col);
          },
          onDrop: (e) => drop(col, e),
          children: [
            /* @__PURE__ */ jsxs6("header", { className: `hd-col-b__head hd-st-top--${statusKey(col)}`, children: [
              /* @__PURE__ */ jsx6("i", { className: `hd-st hd-st--${statusKey(col)}` }),
              /* @__PURE__ */ jsx6("h3", { children: col }),
              /* @__PURE__ */ jsx6("span", { children: cards.length }),
              col === DONE ? /* @__PURE__ */ jsx6("button", { className: "hd-link", onClick: () => setShowDone(!showDone), type: "button", children: showDone ? S.collapse : S.twoWeeks }) : null
            ] }),
            col === columns[0] ? /* @__PURE__ */ jsx6(
              "form",
              {
                className: "hd-card hd-card--add",
                onSubmit: (e) => {
                  e.preventDefault();
                  const title = adding.trim();
                  if (!title) return;
                  setAdding("");
                  void api.add(title, { status: col });
                },
                children: /* @__PURE__ */ jsx6("input", { "aria-label": S.addTo(col), className: "hd-input", onChange: (e) => setAdding(e.target.value), placeholder: S.addPlaceholder, value: adding })
              }
            ) : null,
            folded ? null : /* @__PURE__ */ jsx6("ul", { className: "hd-col-b__cards", children: cards.map((t) => /* @__PURE__ */ jsx6(
              Card,
              {
                now: now2,
                onDragStart: (e) => {
                  e.dataTransfer.setData("text/hd-task", t.id);
                  e.dataTransfer.effectAllowed = "move";
                },
                onMenu: (x3, y3) => setMenu({ id: t.id, x: x3, y: y3 }),
                onOpen: () => setEditing(t.id),
                project: projects.get(t.project_ids?.[0] ?? ""),
                t
              },
              t.id
            )) })
          ]
        },
        col
      );
    }) }),
    editingTask ? /* @__PURE__ */ jsx6(EditCard, { api, onClose: () => setEditing(null), projects: data.projects, t: editingTask }) : null,
    menu ? /* @__PURE__ */ jsx6("div", { className: "hd-menu-veil", onClick: () => setMenu(null), onContextMenu: (e) => {
      e.preventDefault();
      setMenu(null);
    }, onKeyDown: (e) => e.key === "Escape" && setMenu(null), role: "presentation", children: /* @__PURE__ */ jsxs6("div", { className: "hd-menu", role: "menu", style: { left: menu.x, top: menu.y }, children: [
      /* @__PURE__ */ jsx6("button", { autoFocus: true, onClick: () => {
        setEditing(menu.id);
        setMenu(null);
      }, role: "menuitem", type: "button", children: S.openEdit }),
      columns.filter((c2) => c2 !== items.find((t) => t.id === menu.id)?.status).map((c2) => /* @__PURE__ */ jsxs6("button", { onClick: () => {
        void api.update(menu.id, { status: c2 });
        setMenu(null);
      }, role: "menuitem", type: "button", children: [
        /* @__PURE__ */ jsx6("i", { className: `hd-st hd-st--${statusKey(c2)}` }),
        S.moveTo(c2)
      ] }, c2)),
      /* @__PURE__ */ jsx6("button", { className: "is-danger", onClick: () => {
        setConfirmId(menu.id);
        setMenu(null);
      }, role: "menuitem", type: "button", children: S.deleteEllipsis })
    ] }) }) : null,
    confirmId ? /* @__PURE__ */ jsx6("div", { className: "hd-modal", onClick: (e) => e.target === e.currentTarget && setConfirmId(null), role: "presentation", children: /* @__PURE__ */ jsx6("div", { className: "hd-modal__box", children: /* @__PURE__ */ jsx6(
      ConfirmDelete,
      {
        onNo: () => setConfirmId(null),
        onYes: () => {
          const t = items.find((x3) => x3.id === confirmId);
          setConfirmId(null);
          if (t) void api.remove(t.id, t.title);
        },
        title: items.find((x3) => x3.id === confirmId)?.title ?? ""
      }
    ) }) }) : null
  ] });
}

// src/components/media.tsx
import { useState as useState6 } from "react";
import { jsx as jsx7, jsxs as jsxs7 } from "react/jsx-runtime";
var MEDIA_ST = { todo: "inbox", doing: "doing", done: "done" };
function shortDuration(d) {
  return d.replace(/^00:/, "").replace(/^0(\d)/, "$1");
}
function MediaCard({ m: m2, onOpen, onDragStart }) {
  const who = [m2.speaker, m2.channel].filter(Boolean).join(" \xB7 ");
  const facts = [m2.duration && shortDuration(m2.duration), m2.published].filter(Boolean).join(" \xB7 ");
  return /* @__PURE__ */ jsxs7("li", { className: `hd-card hd-card--st hd-st-edge--${MEDIA_ST[m2.status]}${m2.status === "done" ? " is-done" : ""}`, "data-id": m2.id, draggable: true, onDragStart, children: [
    /* @__PURE__ */ jsxs7("button", { className: "hd-card__main", onClick: onOpen, title: S.openNoteTitle, type: "button", children: [
      /* @__PURE__ */ jsx7("span", { className: "hd-card__title", children: m2.title }),
      who ? /* @__PURE__ */ jsx7("span", { className: "hd-media__who", children: who }) : null,
      facts ? /* @__PURE__ */ jsx7("span", { className: "hd-media__facts", children: facts }) : null,
      m2.comment ? /* @__PURE__ */ jsx7("span", { className: "hd-media__comment", children: m2.comment }) : null,
      m2.topics.length ? /* @__PURE__ */ jsx7("span", { className: "hd-media__topics", children: m2.topics.slice(0, 4).map((t) => /* @__PURE__ */ jsx7("span", { className: "hd-badge", children: t }, t)) }) : null
    ] }),
    /* @__PURE__ */ jsxs7("span", { className: "hd-media__foot", children: [
      m2.quality === "review" ? /* @__PURE__ */ jsx7("span", { className: "hd-badge hd-badge--warn", title: "quality-status: review", children: S.needsReview }) : null,
      m2.url ? /* @__PURE__ */ jsx7("a", { className: "hd-link", href: m2.url, onClick: (e) => {
        e.preventDefault();
        rt.openExternal(m2.url);
      }, title: m2.url, children: S.openVideo }) : null
    ] })
  ] });
}
function MediaBoard({ data, loading, error, view, onView, onMove, onOpen, onRefresh }) {
  const [over, setOver] = useState6(null);
  const items = data?.items ?? [];
  const columns = data?.columns ?? S.mediaColumns;
  return /* @__PURE__ */ jsxs7("section", { "aria-label": S.mediaNotes, className: "hd-board hd-media", children: [
    /* @__PURE__ */ jsxs7("div", { className: "hd-board__head", children: [
      /* @__PURE__ */ jsx7("h2", { children: S.media }),
      /* @__PURE__ */ jsx7(ViewSeg, { onView, view }),
      /* @__PURE__ */ jsxs7("span", { className: "hd-sec__meta", children: [
        /* @__PURE__ */ jsx7("b", { children: items.length }),
        S.mediaCount(data?.folder ?? "Media")
      ] }),
      /* @__PURE__ */ jsx7("button", { "aria-label": S.refreshMedia, className: "hd-iconbtn", onClick: onRefresh, title: S.refresh, type: "button", children: /* @__PURE__ */ jsxs7("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: [
        /* @__PURE__ */ jsx7("path", { d: "M13.2 8a5.2 5.2 0 1 1-1.5-3.7" }),
        /* @__PURE__ */ jsx7("path", { d: "M12.2 1.9v2.7H9.5" })
      ] }) })
    ] }),
    error ? /* @__PURE__ */ jsx7("div", { className: "hd-board__empty", children: /* @__PURE__ */ jsx7(Notice, { tone: "bad", children: error }) }) : null,
    loading && !data ? /* @__PURE__ */ jsx7("div", { className: "hd-board__empty", children: /* @__PURE__ */ jsx7("p", { className: "hd-note", children: S.loading }) }) : null,
    /* @__PURE__ */ jsx7("div", { className: "hd-board__cols hd-media__cols", children: columns.map((col) => {
      const cards = items.filter((m2) => m2.status === col.id);
      return /* @__PURE__ */ jsxs7(
        "div",
        {
          className: `hd-col-b${over === col.id ? " is-over" : ""}`,
          onDragLeave: (e) => e.currentTarget === e.target && setOver(null),
          onDragOver: (e) => {
            e.preventDefault();
            setOver(col.id);
          },
          onDrop: (e) => {
            e.preventDefault();
            setOver(null);
            const m2 = items.find((x3) => x3.id === e.dataTransfer.getData("text/hd-media"));
            if (m2 && m2.status !== col.id) onMove(m2, col.id);
          },
          children: [
            /* @__PURE__ */ jsxs7("header", { className: `hd-col-b__head hd-st-top--${MEDIA_ST[col.id]}`, children: [
              /* @__PURE__ */ jsx7("i", { className: `hd-st hd-st--${MEDIA_ST[col.id]}` }),
              /* @__PURE__ */ jsx7("h3", { children: col.label }),
              /* @__PURE__ */ jsx7("span", { children: cards.length })
            ] }),
            /* @__PURE__ */ jsxs7("ul", { className: "hd-col-b__cards", children: [
              cards.map((m2) => /* @__PURE__ */ jsx7(
                MediaCard,
                {
                  m: m2,
                  onDragStart: (e) => {
                    e.dataTransfer.setData("text/hd-media", m2.id);
                    e.dataTransfer.effectAllowed = "move";
                  },
                  onOpen: () => onOpen(m2)
                },
                m2.id
              )),
              !cards.length && data ? /* @__PURE__ */ jsx7("li", { className: "hd-note hd-media__empty", children: S.empty }) : null
            ] })
          ]
        },
        col.id
      );
    }) })
  ] });
}

// src/components/deck.tsx
import { Fragment as Fragment5, jsx as jsx8, jsxs as jsxs8 } from "react/jsx-runtime";
var BRAIN_SLOT = {
  people: "people",
  projects: "projects",
  decisions: "decisions",
  concepts: "concepts",
  companies: "papers"
};
function BrainChanges({ section, now: now2, onHover, onOpen }) {
  const items = section?.items ?? [];
  return /* @__PURE__ */ jsxs8(Sec, { className: "hd-brain", id: "brain", meta: section?.note ?? S.hoverToShow, title: section?.title ?? S.brainTitle, children: [
    /* @__PURE__ */ jsx8("ul", { className: "hd-deck__list", children: items.map((it, i) => {
      const t = parseTime(it.time);
      const kind = it.badge ?? "";
      return /* @__PURE__ */ jsxs8(
        "li",
        {
          className: "hd-row",
          onBlur: () => onHover(null),
          onClick: () => onOpen(it.title),
          onFocus: () => onHover(it.title),
          onKeyDown: (e) => e.key === "Enter" && onOpen(it.title),
          onPointerEnter: () => onHover(it.title),
          onPointerLeave: () => onHover(null),
          style: { "--gc": `var(--hd-g-${BRAIN_SLOT[kind] ?? "concepts"})` },
          tabIndex: 0,
          title: it.detail || it.title,
          children: [
            /* @__PURE__ */ jsx8("i", {}),
            /* @__PURE__ */ jsxs8("div", { className: "hd-row__title", children: [
              /* @__PURE__ */ jsx8("span", { children: it.title }),
              /* @__PURE__ */ jsx8("span", { children: S.kind[kind] ?? kind })
            ] }),
            /* @__PURE__ */ jsx8("time", { className: "hd-row__time", children: t ? whenText(t, now2) : "" })
          ]
        },
        i
      );
    }) }),
    section?.error ? /* @__PURE__ */ jsx8(Notice, { tone: "bad", children: section.error }) : null
  ] });
}
function PapersMeter({ p, section, now: now2, onOpen, onRefresh, mark, onMark }) {
  const title = section?.title ?? S.papersTitle;
  const again = onRefresh ? /* @__PURE__ */ jsx8(RefreshButton, { label: title, onRefresh }) : null;
  if (!p) {
    return /* @__PURE__ */ jsx8(Sec, { className: "hd-papers", id: "papers", meta: again, title, children: /* @__PURE__ */ jsx8("p", { className: "hd-note", children: section?.note ?? section?.error ?? S.papersUnreadable }) });
  }
  const parts = [
    [S.papersDone, p.done, "var(--hd-text)"],
    [S.papersClaimed, p.claimed, "var(--hd-accent)"],
    [S.papersFailed, p.failed, "var(--hd-bad)"],
    [S.papersPending, p.pending, "var(--hd-tick)"]
  ];
  return /* @__PURE__ */ jsxs8(Sec, { className: "hd-papers", id: "papers", meta: /* @__PURE__ */ jsxs8(Fragment5, { children: [
    p.onDemand ? S.onDemand(p.onDemand) : null,
    again
  ] }), title, children: [
    /* @__PURE__ */ jsxs8("div", { className: "hd-papers__big", children: [
      /* @__PURE__ */ jsxs8("div", { children: [
        /* @__PURE__ */ jsx8("b", { children: p.done }),
        /* @__PURE__ */ jsx8("span", { children: S.papersOfGoal(p.goal) })
      ] }),
      /* @__PURE__ */ jsxs8("em", { children: [
        p.goal ? (p.done / p.goal * 100).toFixed(0) : 0,
        "%"
      ] })
    ] }),
    /* @__PURE__ */ jsx8(
      Meter,
      {
        label: S.papersMeter(p.done, p.goal, p.read),
        max: p.goal || 1,
        over: { value: p.read, color: "var(--hd-ok)" },
        plain: true,
        segs: parts.slice(0, 3).map(([, value, color]) => ({ value, color }))
      }
    ),
    /* @__PURE__ */ jsxs8("div", { className: "hd-key", children: [
      parts.map(([name, value, color]) => /* @__PURE__ */ jsxs8("span", { children: [
        /* @__PURE__ */ jsx8("i", { style: { "--kc": color } }),
        `${name} ${value}`
      ] }, name)),
      /* @__PURE__ */ jsxs8(MarkLabel, { id: "read-done", mark, onMark, title: S.readDoneTitle, children: [
        /* @__PURE__ */ jsx8("i", { className: "hd-key__over", style: { "--kc": "var(--hd-ok)" } }),
        S.readOfDone(p.read, p.done ? Math.round(p.read / p.done * 100) : 0)
      ] })
    ] }),
    /* @__PURE__ */ jsx8(RecentNotes, { items: p.recent, now: now2, onOpen })
  ] });
}
function RecentNotes({ items, now: now2, onOpen }) {
  if (!items.length) return null;
  return /* @__PURE__ */ jsx8("ul", { className: "hd-deck__list hd-papers__recent", children: items.map((it, i) => {
    const t = parseTime(it.time);
    return /* @__PURE__ */ jsxs8("li", { className: "hd-row", title: it.detail ?? it.title, children: [
      it.note && onOpen ? /* @__PURE__ */ jsx8("button", { className: "hd-row__title hd-papers__open", onClick: () => onOpen(it.note), title: S.openNote(it.title), type: "button", children: it.title }) : /* @__PURE__ */ jsx8("div", { className: "hd-row__title", children: it.title }),
      it.badge ? /* @__PURE__ */ jsx8("span", { className: `hd-badge${it.tone === "bad" ? " hd-badge--bad" : ""}`, children: it.badge }) : /* @__PURE__ */ jsx8("span", {}),
      /* @__PURE__ */ jsx8("time", { className: "hd-row__time", children: t ? whenText(t, now2) : "" })
    ] }, i);
  }) });
}
function ConceptsMeter({ c: c2, section, now: now2, onOpen, onRefresh, id = "concepts", noun = S.conceptNoun, unit = S.unitNotes, mark, onMark }) {
  const title = section?.title ?? S.reviewTitle(noun);
  const again = onRefresh ? /* @__PURE__ */ jsx8(RefreshButton, { label: title, onRefresh }) : null;
  if (!c2) {
    return /* @__PURE__ */ jsx8(Sec, { className: "hd-papers hd-concepts", id, meta: again, title, children: /* @__PURE__ */ jsx8("p", { className: "hd-note", children: section?.note ?? section?.error ?? S.reviewUnreadable }) });
  }
  return /* @__PURE__ */ jsxs8(Sec, { className: "hd-papers hd-concepts", id, meta: /* @__PURE__ */ jsxs8(Fragment5, { children: [
    c2.doing ? /* @__PURE__ */ jsx8(MarkLabel, { id: "ver-doing", mark, onMark, title: S.verDoingTitle, children: S.reviewing(c2.doing) }) : "Verified",
    again
  ] }), title, children: [
    /* @__PURE__ */ jsxs8("div", { className: "hd-papers__big", children: [
      /* @__PURE__ */ jsxs8(MarkLabel, { id: "ver-done", mark, onMark, title: S.verDoneTitle, children: [
        /* @__PURE__ */ jsx8("b", { children: c2.done }),
        /* @__PURE__ */ jsxs8("span", { children: [
          "/ ",
          c2.total,
          unit
        ] })
      ] }),
      /* @__PURE__ */ jsxs8("em", { children: [
        c2.total ? (c2.done / c2.total * 100).toFixed(0) : 0,
        "%"
      ] })
    ] }),
    /* @__PURE__ */ jsx8(
      Meter,
      {
        label: S.reviewMeter(noun, c2.total, c2.done, c2.doing, unit),
        max: c2.total || 1,
        plain: true,
        segs: [{ value: c2.done, color: "var(--hd-ok)" }, { value: c2.doing, color: "var(--hd-accent)" }]
      }
    ),
    /* @__PURE__ */ jsx8("div", { className: "hd-key", children: c2.domains.map((d) => /* @__PURE__ */ jsxs8("span", { title: S.domainReviewed(d.name, d.total, d.done, unit), children: [
      /* @__PURE__ */ jsx8("i", { style: { "--kc": d.done && d.done === d.total ? "var(--hd-ok)" : "var(--hd-tick)" } }),
      `${d.name} ${d.done}/${d.total}`
    ] }, d.name)) }),
    /* @__PURE__ */ jsx8(RecentNotes, { items: c2.recent, now: now2, onOpen })
  ] });
}
function Chores({ section }) {
  const items = [...section?.items ?? []].sort((a2, b) => (parseTime(b.time)?.getTime() ?? 0) - (parseTime(a2.time)?.getTime() ?? 0));
  const bad = items.filter((i) => i.tone === "bad");
  return /* @__PURE__ */ jsxs8(
    Sec,
    {
      className: "hd-chores",
      id: "chores",
      meta: /* @__PURE__ */ jsxs8(Fragment5, { children: [
        bad.length ? /* @__PURE__ */ jsx8("b", { style: { color: "var(--hd-bad)" }, children: S.failedCount(bad.length) }) : /* @__PURE__ */ jsx8("b", { children: S.allOk }),
        S.itemCount(items.length)
      ] }),
      title: section?.title ?? S.choresTitle,
      children: [
        /* @__PURE__ */ jsx8("ul", { className: "hd-deck__list", children: items.map((it, i) => {
          const t = parseTime(it.time);
          return /* @__PURE__ */ jsxs8("li", { className: "hd-row", title: it.detail, children: [
            /* @__PURE__ */ jsx8(Icon, { name: choreIcon(it.title) }),
            /* @__PURE__ */ jsx8("div", { className: "hd-row__title", children: it.title }),
            it.badge ? /* @__PURE__ */ jsx8("span", { className: "hd-badge hd-badge--bad", title: it.detail, children: it.badge }) : /* @__PURE__ */ jsx8("span", { className: "is-okmark", children: it.tone === "muted" ? S.noRecord : S.ok }),
            /* @__PURE__ */ jsx8("time", { className: "hd-row__time", children: t ? whenText(t, /* @__PURE__ */ new Date()) : "" })
          ] }, i);
        }) }),
        section?.error ? /* @__PURE__ */ jsx8(Notice, { tone: "bad", children: section.error }) : null
      ]
    }
  );
}
function MarkLabel({ id, mark, onMark, title, children }) {
  if (!onMark) return /* @__PURE__ */ jsx8("span", { title, children });
  return /* @__PURE__ */ jsx8("button", { "aria-pressed": mark === id, className: "hd-marklabel", onClick: () => onMark(mark === id ? null : id), title, type: "button", children });
}

// src/components/left.tsx
import { useState as useState7 } from "react";
import { Fragment as Fragment6, jsx as jsx9, jsxs as jsxs9 } from "react/jsx-runtime";
var posOf = (t, now2, START, END) => Math.max(0, Math.min(1, (t.getHours() + t.getMinutes() / 60 + (sameDay(t, now2) ? 0 : 24) - START) / (END - START))) * 100;
function DayRuler({ rows, now: now2 }) {
  const START = 6;
  const END = 24;
  const pos = (t) => posOf(t, now2, START, END);
  const ticks = [];
  for (let hr = START; hr <= END; hr += 3) {
    const left = (hr - START) / (END - START) * 100;
    ticks.push(/* @__PURE__ */ jsx9("i", { className: "hd-ruler__tick", style: { left: `${left}%` } }, `t${hr}`));
    ticks.push(/* @__PURE__ */ jsx9("span", { className: "hd-ruler__label", style: { left: `${left}%` }, children: pad2(hr) }, `l${hr}`));
  }
  return /* @__PURE__ */ jsxs9("div", { "aria-label": S.rulerLabel, className: "hd-ruler", role: "img", children: [
    /* @__PURE__ */ jsx9("div", { className: "hd-ruler__axis" }),
    ticks,
    rows.map(
      (r, i) => r.kind === "event" ? /* @__PURE__ */ jsx9(
        "i",
        {
          className: `hd-ruler__event ${r.end <= now2 || r.done ? "is-past" : r.time <= now2 ? "is-now" : ""}`,
          style: { left: `${pos(r.time)}%`, width: `${pos(r.end) - pos(r.time)}%` },
          title: `${hm(r.time)}\u2013${hm(r.end)} ${r.title}`
        },
        i
      ) : /* @__PURE__ */ jsx9("i", { className: `hd-ruler__mark${r.time <= now2 ? " is-past" : ""}`, style: { left: `${pos(r.time)}%` }, title: `${hm(r.time)} ${r.label} \xB7 ${r.title}` }, i)
    ),
    /* @__PURE__ */ jsx9("i", { className: `hd-ruler__now${pos(now2) > 88 ? " is-flip" : ""}`, "data-label": S.now, style: { left: `${pos(now2)}%` } })
  ] });
}
var Rail = ({ children }) => /* @__PURE__ */ jsxs9("span", { className: "hd-tl__rail", children: [
  /* @__PURE__ */ jsx9("i", { className: "hd-tl__dot" }),
  children
] });
var Src = ({ name }) => /* @__PURE__ */ jsx9("span", { className: "hd-tl__src", children: name ? /* @__PURE__ */ jsx9(Icon, { name }) : null });
function Timeline({ rows, now: now2, unplaced, study, podcast, notice }) {
  const [open, setOpen] = useState7(null);
  const evs = rows.filter((r) => r.kind === "event");
  const left = evs.filter((e) => e.end > now2 && !e.done).length;
  const running = evs.find((e) => e.time <= now2 && e.end > now2 && !e.done);
  const next = evs.find((e) => e.time > now2 && !e.done);
  const items = [];
  let gapDone = !!running;
  rows.forEach((r, i) => {
    if (!gapDone && r.time > now2) {
      gapDone = true;
      items.push(
        /* @__PURE__ */ jsxs9("li", { className: "hd-tl__row hd-tl__row--gap", children: [
          /* @__PURE__ */ jsx9("time", { className: "hd-tl__time", children: hm(now2) }),
          /* @__PURE__ */ jsx9(Rail, {}),
          /* @__PURE__ */ jsx9("div", { className: "hd-tl__body", children: next ? S.nowNext(span((next.time.getTime() - now2.getTime()) / 6e4)) : S.now }),
          /* @__PURE__ */ jsx9("span", {})
        ] }, "gap")
      );
    }
    if (r.kind === "mark") {
      items.push(
        /* @__PURE__ */ jsxs9("li", { className: `hd-tl__row hd-tl__row--mark${r.time <= now2 ? " is-past" : ""}`, children: [
          /* @__PURE__ */ jsx9("time", { className: "hd-tl__time", children: hm(r.time) }),
          /* @__PURE__ */ jsx9(Rail, {}),
          /* @__PURE__ */ jsxs9("div", { className: "hd-tl__body", children: [
            /* @__PURE__ */ jsx9("em", { children: r.label }),
            /* @__PURE__ */ jsx9("span", { children: r.title })
          ] }),
          /* @__PURE__ */ jsx9(Src, { name: r.src })
        ] }, i)
      );
      return;
    }
    const state = r.end <= now2 || r.done ? "is-past" : r === running ? "is-now" : r === next ? "is-next" : "";
    const pct = r === running ? (now2.getTime() - r.time.getTime()) / (r.end.getTime() - r.time.getTime()) : 0;
    items.push(
      /* @__PURE__ */ jsxs9("li", { className: `hd-tl__row ${state}`, children: [
        /* @__PURE__ */ jsx9("time", { className: "hd-tl__time", dateTime: r.time.toISOString(), children: hm(r.time) }),
        /* @__PURE__ */ jsx9(Rail, { children: r === running ? /* @__PURE__ */ jsxs9(Fragment6, { children: [
          /* @__PURE__ */ jsx9("i", { className: "hd-tl__fill", style: { height: `calc((100% - 12px) * ${pct})` } }),
          /* @__PURE__ */ jsx9("i", { className: "hd-tl__caret", style: { top: `calc(12px + (100% - 12px) * ${pct})` } })
        ] }) : null }),
        /* @__PURE__ */ jsxs9("div", { className: "hd-tl__body", children: [
          /* @__PURE__ */ jsx9("div", { className: "hd-tl__title", children: r.done ? `\u2713 ${r.title}` : r.title }),
          state !== "is-past" ? /* @__PURE__ */ jsx9("div", { className: "hd-tl__detail", children: [S.until(hm(r.end)), r.detail].filter(Boolean).join(" \xB7 ") }) : null,
          r === running ? /* @__PURE__ */ jsx9("div", { className: "hd-tl__live", children: S.left(span((r.end.getTime() - now2.getTime()) / 6e4)) }) : null
        ] }),
        /* @__PURE__ */ jsx9(Src, { name: r.src })
      ] }, i)
    );
  });
  if (!gapDone && rows.length) {
    items.push(
      /* @__PURE__ */ jsxs9("li", { className: "hd-tl__row hd-tl__row--gap", children: [
        /* @__PURE__ */ jsx9("time", { className: "hd-tl__time", children: hm(now2) }),
        /* @__PURE__ */ jsx9(Rail, {}),
        /* @__PURE__ */ jsx9("div", { className: "hd-tl__body", children: S.nowNothingLeft }),
        /* @__PURE__ */ jsx9("span", {})
      ] }, "gap-end")
    );
  }
  unplaced.forEach(
    (u, i) => items.push(
      /* @__PURE__ */ jsxs9("li", { className: "hd-tl__row hd-tl__row--loose", children: [
        /* @__PURE__ */ jsx9("span", { className: "hd-tl__time", children: S.noTime }),
        /* @__PURE__ */ jsx9(Rail, {}),
        /* @__PURE__ */ jsx9("div", { className: "hd-tl__body", children: /* @__PURE__ */ jsx9("span", { className: u.tone === "muted" ? "hd-dim" : void 0, children: u.title }) }),
        /* @__PURE__ */ jsx9(Src, { name: "gcal" })
      ] }, `u${i}`)
    )
  );
  study.forEach(
    (b, i) => items.push(
      /* @__PURE__ */ jsxs9("li", { className: "hd-tl__row hd-tl__row--loose", children: [
        /* @__PURE__ */ jsx9("span", { className: "hd-tl__time", children: i === 0 ? S.study : "" }),
        /* @__PURE__ */ jsx9(Rail, {}),
        /* @__PURE__ */ jsxs9("div", { className: "hd-tl__stack", children: [
          /* @__PURE__ */ jsxs9("button", { "aria-expanded": open === i, className: "hd-tl__body hd-tl__more", disabled: !b.lines.length, onClick: () => setOpen(open === i ? null : i), title: b.lines.join("\n"), type: "button", children: [
            /* @__PURE__ */ jsx9("span", { children: b.title }),
            /* @__PURE__ */ jsx9("span", { children: b.minutes })
          ] }),
          open === i ? /* @__PURE__ */ jsx9("ul", { className: "hd-tl__lines", children: b.lines.map((l, j) => /* @__PURE__ */ jsx9("li", { children: l }, j)) }) : null
        ] }),
        /* @__PURE__ */ jsx9(Src, { name: "study" })
      ] }, `s${i}`)
    )
  );
  if (podcast) {
    items.push(
      /* @__PURE__ */ jsxs9("li", { className: "hd-tl__row hd-tl__row--loose", children: [
        /* @__PURE__ */ jsx9("span", { className: "hd-tl__time", children: S.listen }),
        /* @__PURE__ */ jsx9(Rail, {}),
        /* @__PURE__ */ jsxs9("div", { className: "hd-tl__body", children: [
          /* @__PURE__ */ jsx9("span", { children: podcast.title }),
          /* @__PURE__ */ jsx9("span", { children: podcast.detail })
        ] }),
        /* @__PURE__ */ jsx9(Src, { name: "podcast" })
      ] }, "podcast")
    );
  }
  return /* @__PURE__ */ jsxs9(Sec, { id: "schedule", meta: /* @__PURE__ */ jsxs9(Fragment6, { children: [
    /* @__PURE__ */ jsx9("b", { children: S.countLeft(left) }),
    S.leftWord
  ] }), title: S.todayTitle, children: [
    notice ? /* @__PURE__ */ jsx9(Notice, { tone: "quiet", children: notice }) : null,
    items.length ? /* @__PURE__ */ jsx9("ol", { className: "hd-tl", children: items }) : /* @__PURE__ */ jsx9("p", { className: "hd-note hd-empty", children: S.nothingToday })
  ] });
}
function WeekList({ evs, unplaced, now: now2 }) {
  const upcoming = evs.filter((e) => dayDiff(e.start, now2) > 0);
  let last = null;
  return /* @__PURE__ */ jsxs9(Sec, { className: "hd-week", id: "week", meta: /* @__PURE__ */ jsx9("b", { children: S.count(upcoming.length) }), title: S.weekTitle, children: [
    /* @__PURE__ */ jsx9("ul", { children: upcoming.map((it, i) => {
      const newDay = !last || !sameDay(last, it.start);
      const row = /* @__PURE__ */ jsxs9("li", { className: `hd-row${newDay && last ? " is-newday" : ""}`, children: [
        /* @__PURE__ */ jsx9("span", { className: "hd-week__day", children: newDay ? /* @__PURE__ */ jsxs9(Fragment6, { children: [
          S.days[it.start.getDay()],
          /* @__PURE__ */ jsx9("small", { children: it.start.getDate() })
        ] }) : null }),
        /* @__PURE__ */ jsx9("time", { className: "hd-row__time", children: it.allDay ? S.allDay : hm(it.start) }),
        /* @__PURE__ */ jsxs9("div", { className: "hd-row__main", children: [
          /* @__PURE__ */ jsx9("div", { className: "hd-row__title", children: it.title }),
          /* @__PURE__ */ jsx9("div", { className: "hd-row__detail", children: it.detail })
        ] }),
        /* @__PURE__ */ jsx9(Icon, { name: it.src })
      ] }, i);
      last = it.start;
      return row;
    }) }),
    unplaced.length ? /* @__PURE__ */ jsx9("ul", { className: "hd-plain", children: unplaced.map((u, i) => /* @__PURE__ */ jsx9("li", { className: u.tone === "muted" ? "hd-dim" : void 0, children: u.title }, i)) }) : null,
    !upcoming.length && !unplaced.length ? /* @__PURE__ */ jsx9("p", { className: "hd-note hd-empty", children: S.nothingThisWeek }) : null
  ] });
}
function DdayHorizon({ dated, undated, now: now2, windowDays = 90 }) {
  const W = windowDays;
  const day = (n) => new Date(now2.getFullYear(), now2.getMonth(), now2.getDate() + n);
  const kids = [
    /* @__PURE__ */ jsx9("div", { className: "hd-hz__axis" }, "axis"),
    /* @__PURE__ */ jsx9("span", { className: "hd-hz__label hd-hz__label--edge", style: { left: 0 }, children: S.today }, "today")
  ];
  for (let n = 1; n <= W; n++) {
    if (day(n).getDate() === 1) {
      kids.push(/* @__PURE__ */ jsx9("i", { className: "hd-hz__tick", style: { left: `${n / W * 100}%` } }, `t${n}`));
      if (n > 8) kids.push(/* @__PURE__ */ jsx9("span", { className: "hd-hz__label", style: { left: `${n / W * 100}%` }, children: S.month(day(n)) }, `l${n}`));
    }
  }
  for (const it of dated.filter((d) => d.days <= W)) {
    const near = it.days <= 30 ? " is-near" : "";
    const left = { left: `${it.days / W * 100}%` };
    kids.push(/* @__PURE__ */ jsx9("span", { className: `hd-hz__num${near}`, style: left, children: it.days }, `n${it.title}`));
    kids.push(/* @__PURE__ */ jsx9("i", { className: `hd-hz__dot${near}`, style: left, title: `${it.title} D-${it.days}` }, `d${it.title}`));
  }
  return /* @__PURE__ */ jsxs9(Sec, { className: "hd-dday", id: "dday", meta: S.nextDays(W), title: S.ddayTitle, children: [
    /* @__PURE__ */ jsx9("div", { "aria-label": dated.map((i) => S.daysLeft(i.title, i.days)).join(", "), className: "hd-hz", role: "img", children: kids }),
    /* @__PURE__ */ jsx9("ul", { children: dated.map((it, i) => {
      const when = day(it.days);
      return /* @__PURE__ */ jsxs9("li", { className: "hd-row", children: [
        /* @__PURE__ */ jsxs9("span", { className: `hd-dday__d${it.days <= 30 ? " is-near" : ""}`, children: [
          "D-",
          it.days
        ] }),
        /* @__PURE__ */ jsx9("div", { className: "hd-row__title", title: it.title, children: it.title }),
        /* @__PURE__ */ jsx9("time", { className: "hd-row__time", children: S.ddayDate(when) })
      ] }, i);
    }) }),
    undated.length ? /* @__PURE__ */ jsx9("ul", { className: "hd-plain", children: undated.map((u, i) => /* @__PURE__ */ jsx9("li", { className: u.tone === "muted" ? "hd-dim" : void 0, children: u.title }, i)) }) : null
  ] });
}

// src/components/base-view.tsx
import { useCallback as useCallback3, useEffect as useEffect4, useState as useState9 } from "react";

// src/components/reader.tsx
import { Streamdown } from "@hermes/plugin-sdk";
import { useCallback as useCallback2, useEffect as useEffect3, useMemo as useMemo3, useState as useState8 } from "react";

// src/frontmatter.ts
function splitFm(text) {
  const m2 = /^---[ \t]*(\r?\n)/.exec(text);
  const none = { present: false, open: "", inner: "", close: "", body: text, eol: text.includes("\r\n") ? "\r\n" : "\n" };
  if (!m2) return none;
  const re = /^---[ \t]*(\r?\n|$)/gm;
  re.lastIndex = m2[0].length;
  const c2 = re.exec(text);
  if (!c2) return none;
  return { present: true, open: m2[0], inner: text.slice(m2[0].length, c2.index), close: c2[0], body: text.slice(c2.index + c2[0].length), eol: m2[1] };
}
function replaceFm(text, inner) {
  const p = splitFm(text);
  const block = inner && !inner.endsWith("\n") ? inner + p.eol : inner;
  return p.present ? p.open + block + p.close + p.body : `---${p.eol}${block}---${p.eol}${text}`;
}
function replaceBody(text, body) {
  const p = splitFm(text);
  return p.present ? p.open + p.inner + p.close + body : body;
}
function rawKeys(inner) {
  return [...inner.matchAll(/^([^\s#:'"-][^:\n]*?):(?:\s|$)/gm)].map((m2) => m2[1].trim());
}
var MACHINE_KEYS = ["template-id", "source-coverage", "quality-status"];

// src/markdown.ts
function stripFrontmatter(text) {
  return text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}
function toSafeMarkdown(text) {
  let md = stripFrontmatter(text);
  md = md.replace(/!\[\[([^\]\n]+)\]\]/g, (_m, t) => {
    const name = t.split("|")[0].split("#")[0].trim();
    if (/\.base$/i.test(name)) return `[\u25A6 ${name.split("/").pop().replace(/\.base$/i, "")}](#hd/${encodeURIComponent(name)})`;
    return `*${S.attachment(name.split("/").pop() ?? name)}*`;
  });
  md = md.replace(/!\[([^\]\n]*)\]\(([^)\s]+)[^)]*\)/g, (_m, alt, url) => `*${S.picture(alt || (url.split("/").pop() ?? url))}*`);
  md = md.replace(/\[\[([^\]\n]+)\]\]/g, (_m, raw) => {
    const [target = "", label] = raw.split("|");
    const name = target.split("#")[0].trim();
    const shown = (label ?? target).trim().replace(/[[\]]/g, "");
    return name ? `[${shown}](#hd/${encodeURIComponent(name)})` : shown;
  });
  md = md.replace(/<\/?[a-zA-Z][^>\n]*>/g, "");
  return md;
}
function linkAction(href) {
  if (href.startsWith("#hd/")) return { kind: "note", target: decodeURIComponent(href.slice(4)) };
  if (/^https?:\/\//i.test(href)) return { kind: "external", url: href };
  return { kind: "none" };
}

// src/components/reader.tsx
import { Fragment as Fragment7, jsx as jsx10, jsxs as jsxs10 } from "react/jsx-runtime";
function useReaderKeys(onClose, onBack, blocked) {
  useEffect3(() => {
    const onKey = (e) => {
      if (blocked) return;
      if (e.key === "Escape") onClose();
      else if (onBack && (e.metaKey && e.key === "[" || e.altKey && e.key === "ArrowLeft")) {
        e.preventDefault();
        onBack();
      }
    };
    const onMouse = (e) => {
      if (e.button === 3 && onBack && !blocked) {
        e.preventDefault();
        onBack();
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mouseup", onMouse);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mouseup", onMouse);
    };
  }, [blocked, onClose, onBack]);
}
function LinkText({ text, onFollow }) {
  if (!onFollow || !text.includes("[[")) return /* @__PURE__ */ jsx10(Fragment7, { children: text });
  return /* @__PURE__ */ jsx10(Fragment7, { children: text.split(/(!?\[\[[^\]\n]+\]\])/).map((part, i) => {
    const m2 = /^!?\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]$/.exec(part);
    if (!m2) return part;
    const target = m2[1].trim();
    return /* @__PURE__ */ jsx10("button", { className: "hd-wikilink", onClick: () => onFollow(target), title: target, type: "button", children: (m2[2] ?? target.split("/").pop()).trim() }, i);
  }) });
}
function FmList({ fm, onFollow }) {
  if (fm.error) return /* @__PURE__ */ jsx10("p", { className: "hd-notice hd-notice--bad", children: fm.error });
  return /* @__PURE__ */ jsx10("dl", { className: "hd-fm__list", children: fm.entries.map((e) => /* @__PURE__ */ jsxs10("div", { className: "hd-fm__row", children: [
    /* @__PURE__ */ jsx10("dt", { children: e.key }),
    /* @__PURE__ */ jsx10("dd", { children: Array.isArray(e.value) ? e.value.length ? /* @__PURE__ */ jsx10("span", { className: "hd-fm__chips", children: e.value.map((v, i) => /* @__PURE__ */ jsx10("span", { className: "hd-badge", children: /* @__PURE__ */ jsx10(LinkText, { onFollow, text: v }) }, i)) }) : /* @__PURE__ */ jsx10("span", { className: "hd-dim", children: "\u2014" }) : e.value === "" ? /* @__PURE__ */ jsx10("span", { className: "hd-dim", children: "\u2014" }) : /* @__PURE__ */ jsx10(LinkText, { onFollow, text: e.value }) })
  ] }, e.key)) });
}
var MD_COMPONENTS = { a: ({ href, children }) => /* @__PURE__ */ jsx10("a", { href, children }) };
var isLocked = (note) => note.view === "brain" && note.id.startsWith("people/");
function Reader({ note, onClose, onFollow, onBack, unlock }) {
  const kind = note.kind ?? note.view;
  const [data, setData] = useState8(null);
  const [error, setError] = useState8("");
  const [session, setSession] = useState8(null);
  const [draftBody, setDraftBody] = useState8(null);
  const [draftFm, setDraftFm] = useState8(null);
  const [fmError, setFmError] = useState8("");
  const [conflict, setConflict] = useState8(false);
  const [busy, setBusy] = useState8(false);
  const [saved, setSaved] = useState8("");
  const [fmOpen, setFmOpenState] = useState8(() => !!rt.storage.get("fmOpen", {})[kind]);
  const setFmOpen = (open) => {
    setFmOpenState(open);
    rt.storage.set("fmOpen", { ...rt.storage.get("fmOpen", {}), [kind]: open });
  };
  const load = useCallback2(async () => {
    setError("");
    try {
      setData(isLocked(note) ? await rt.rest("/note/read", { method: "POST", body: { view: note.view, id: note.id, token: unlock } }) : await rt.rest(`/note?view=${note.view}&id=${encodeURIComponent(note.id)}`));
    } catch (e) {
      if (isLocked(note)) setData(null);
      setError(errInfo(e).message);
    }
  }, [note, unlock]);
  const reset = () => {
    setSession(null);
    setDraftBody(null);
    setDraftFm(null);
    setFmError("");
    setConflict(false);
  };
  useEffect3(() => {
    setData(null);
    reset();
    setSaved("");
    void load();
  }, [load]);
  const editing = draftBody !== null || draftFm !== null;
  useReaderKeys(onClose, onBack, editing);
  const begin = async () => {
    if (session) return session;
    setBusy(true);
    setError("");
    try {
      const r = await rt.rest("/note/edit", { method: "POST", body: { view: note.view, id: note.id, token: unlock } });
      const s = { text: r.text, base: r.base };
      setSession(s);
      return s;
    } catch (e) {
      setError(errInfo(e).message);
      return null;
    } finally {
      setBusy(false);
    }
  };
  const editBody = async () => {
    const s = await begin();
    if (s) setDraftBody(splitFm(s.text).body);
  };
  const editFm = async () => {
    const s = await begin();
    if (!s) return;
    setFmOpen(true);
    setDraftFm(splitFm(s.text).inner);
  };
  const composed = useMemo3(() => {
    if (!session) return null;
    let t = session.text;
    if (draftFm !== null && (splitFm(t).present || draftFm.trim())) t = replaceFm(t, draftFm);
    if (draftBody !== null) t = replaceBody(t, draftBody);
    return t;
  }, [session, draftBody, draftFm]);
  const dirty = composed !== null && session !== null && composed !== session.text;
  const save = async (overwrite = false) => {
    if (!session || composed === null) return;
    setBusy(true);
    setError("");
    setFmError("");
    try {
      const r = await rt.rest("/note/save", {
        method: "POST",
        body: { view: note.view, id: note.id, text: composed, base: session.base, base_text: session.text, overwrite, token: unlock }
      });
      reset();
      if (note.view === "brain") {
        const back = await rt.rest("/note/edit", { method: "POST", body: { view: note.view, id: note.id, token: unlock } });
        setData((d) => d ? { ...d, text: back.text, fm: back.fm } : d);
        setSaved(r.saved ? S.savedGbrain : S.noChanges);
      } else {
        await load();
        setSaved(r.saved ? S.saved : S.noChanges);
      }
    } catch (e) {
      const info = errInfo(e);
      if (info.code === "conflict") setConflict(true);
      else if (info.code === "bad_frontmatter") {
        setFmOpen(true);
        setFmError(info.message);
      } else setError(info.message);
    } finally {
      setBusy(false);
    }
  };
  const md = useMemo3(() => data ? toSafeMarkdown(data.text) : "", [data]);
  const fm = data?.fm;
  const warnKeys = kind !== "brain" && draftFm !== null ? rawKeys(draftFm).filter((k) => MACHINE_KEYS.includes(k)) : [];
  return /* @__PURE__ */ jsxs10("aside", { "aria-label": S.readNote, className: "hd-reader", style: { "--gc": `var(--hd-g-${note.slot})` }, children: [
    /* @__PURE__ */ jsxs10("header", { className: "hd-reader__head", children: [
      onBack ? /* @__PURE__ */ jsx10("button", { "aria-label": S.back, className: "hd-iconbtn", disabled: editing, onClick: onBack, title: S.backTitle, type: "button", children: /* @__PURE__ */ jsx10("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: /* @__PURE__ */ jsx10("path", { d: "M10 3.5 5.5 8l4.5 4.5" }) }) }) : null,
      /* @__PURE__ */ jsxs10("span", { className: "hd-focus__kind", children: [
        /* @__PURE__ */ jsx10("i", {}),
        kind === "media" ? S.media : data?.label ?? (note.view === "brain" ? "brain" : S.wiki)
      ] }),
      /* @__PURE__ */ jsx10("h2", { title: note.id, children: data?.title ?? note.id.split("/").pop() }),
      editing ? /* @__PURE__ */ jsxs10(Fragment7, { children: [
        /* @__PURE__ */ jsx10("button", { className: "hd-btn hd-btn--quiet", disabled: busy, onClick: reset, type: "button", children: S.cancel }),
        /* @__PURE__ */ jsx10("button", { className: "hd-btn", disabled: busy || !dirty, onClick: () => void save(), type: "button", children: S.save })
      ] }) : /* @__PURE__ */ jsx10("button", { className: "hd-btn hd-btn--quiet", disabled: busy || !data, onClick: () => void editBody(), type: "button", children: S.edit }),
      /* @__PURE__ */ jsx10("button", { "aria-label": S.close, className: "hd-iconbtn", onClick: onClose, title: S.closeTitle, type: "button", children: /* @__PURE__ */ jsx10("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: /* @__PURE__ */ jsx10("path", { d: "M4 4l8 8M12 4l-8 8" }) }) })
    ] }),
    data ? /* @__PURE__ */ jsxs10("section", { className: "hd-fm", children: [
      /* @__PURE__ */ jsxs10("div", { className: "hd-fm__head", children: [
        /* @__PURE__ */ jsxs10("button", { "aria-expanded": fmOpen, className: "hd-fm__toggle", onClick: () => setFmOpen(!fmOpen), type: "button", children: [
          /* @__PURE__ */ jsx10("svg", { "aria-hidden": "true", className: "hd-ui hd-fm__chev", viewBox: "0 0 10 10", children: /* @__PURE__ */ jsx10("path", { d: "M2.5 3.8 5 6.3l2.5-2.5" }) }),
          fm?.present ? S.properties(fm.entries.length) : S.noProperties
        ] }),
        fmOpen && draftFm === null ? /* @__PURE__ */ jsx10("button", { className: "hd-link", disabled: busy, onClick: () => void editFm(), type: "button", children: fm?.present ? S.edit : S.add }) : null
      ] }),
      fmOpen ? draftFm !== null ? /* @__PURE__ */ jsxs10("div", { className: "hd-fm__edit", children: [
        /* @__PURE__ */ jsx10("textarea", { "aria-label": S.editYaml, className: "hd-fm__yaml", onChange: (e) => {
          setDraftFm(e.target.value);
          setFmError("");
        }, spellCheck: false, value: draftFm }),
        fmError ? /* @__PURE__ */ jsx10("p", { className: "hd-notice hd-notice--bad", role: "alert", children: fmError }) : null,
        warnKeys.length ? /* @__PURE__ */ jsx10("p", { className: "hd-fm__warn", children: S.managedKeys(warnKeys.join(", ")) }) : null,
        note.view === "brain" ? /* @__PURE__ */ jsx10("p", { className: "hd-note", children: S.gbrainReformat }) : null,
        /* @__PURE__ */ jsx10("p", { className: "hd-note", children: S.yamlHelp })
      ] }) : fm?.present ? /* @__PURE__ */ jsx10(FmList, { fm, onFollow }) : /* @__PURE__ */ jsx10("p", { className: "hd-note", children: S.noPropertiesHelp }) : null
    ] }) : null,
    conflict ? /* @__PURE__ */ jsxs10("div", { className: "hd-reader__conflict", role: "alert", children: [
      /* @__PURE__ */ jsx10("span", { children: S.changedElsewhere }),
      /* @__PURE__ */ jsx10("button", { className: "hd-btn hd-btn--quiet", onClick: () => {
        reset();
        void load();
      }, type: "button", children: S.reload }),
      /* @__PURE__ */ jsx10("button", { className: "hd-btn", onClick: () => void save(true), type: "button", children: S.overwrite })
    ] }) : null,
    error ? /* @__PURE__ */ jsx10("p", { className: "hd-notice hd-notice--bad", children: error }) : null,
    saved && !editing ? /* @__PURE__ */ jsx10("p", { className: "hd-notice hd-notice--quiet", children: saved }) : null,
    draftBody !== null ? /* @__PURE__ */ jsx10("textarea", { "aria-label": S.editBodyLabel, className: "hd-reader__edit", onChange: (e) => setDraftBody(e.target.value), spellCheck: false, value: draftBody }) : /* @__PURE__ */ jsx10(
      "div",
      {
        className: "hd-reader__body",
        onClick: (e) => {
          const a2 = e.target.closest("a");
          if (!a2) return;
          e.preventDefault();
          const act = linkAction(a2.getAttribute("href") ?? "");
          if (act.kind === "note") onFollow(act.target);
          else if (act.kind === "external") rt.openExternal(act.url);
        },
        children: data ? /* @__PURE__ */ jsx10(Streamdown, { components: MD_COMPONENTS, children: md }) : !error ? /* @__PURE__ */ jsx10("p", { className: "hd-note", children: S.loading }) : null
      }
    )
  ] });
}

// src/components/base-view.tsx
import { jsx as jsx11, jsxs as jsxs11 } from "react/jsx-runtime";
function BaseView({ note, onClose, onFollow, onBack }) {
  const [data, setData] = useState9(null);
  const [error, setError] = useState9("");
  const [tab, setTab] = useState9(0);
  useReaderKeys(onClose, onBack, false);
  const load = useCallback3(async () => {
    setError("");
    try {
      setData(await rt.rest(`/base?name=${encodeURIComponent(note.id)}`));
    } catch (e) {
      setError(errInfo(e).message);
    }
  }, [note.id]);
  useEffect4(() => void load(), [load]);
  const v = data?.views[Math.min(tab, (data?.views.length ?? 1) - 1)];
  const title = (data?.name ?? note.id.split("/").pop() ?? note.id).replace(/\.base$/i, "");
  return /* @__PURE__ */ jsxs11("aside", { "aria-label": S.baseTable, className: "hd-reader hd-basev", style: { "--gc": "var(--hd-g-concepts)" }, children: [
    /* @__PURE__ */ jsxs11("header", { className: "hd-reader__head", children: [
      onBack ? /* @__PURE__ */ jsx11("button", { "aria-label": S.back, className: "hd-iconbtn", onClick: onBack, title: S.backTitle, type: "button", children: /* @__PURE__ */ jsx11("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: /* @__PURE__ */ jsx11("path", { d: "M10 3.5 5.5 8l4.5 4.5" }) }) }) : null,
      /* @__PURE__ */ jsxs11("span", { className: "hd-focus__kind", children: [
        /* @__PURE__ */ jsx11("i", {}),
        "base"
      ] }),
      /* @__PURE__ */ jsx11("h2", { title: data?.name ?? note.id, children: title }),
      v ? /* @__PURE__ */ jsx11("span", { className: "hd-basev__count", children: v.total > v.rows.length ? S.rowsOf(v.rows.length, v.total) : S.rows(v.total) }) : null,
      /* @__PURE__ */ jsx11("button", { "aria-label": S.close, className: "hd-iconbtn", onClick: onClose, title: S.closeTitle, type: "button", children: /* @__PURE__ */ jsx11("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: /* @__PURE__ */ jsx11("path", { d: "M4 4l8 8M12 4l-8 8" }) }) })
    ] }),
    data && data.views.length > 1 ? /* @__PURE__ */ jsx11("div", { className: "hd-basev__tabs", role: "tablist", children: data.views.map((x3, i) => /* @__PURE__ */ jsx11("button", { "aria-selected": i === tab, className: "hd-basev__tab", onClick: () => setTab(i), role: "tab", type: "button", children: x3.name }, i)) }) : null,
    /* @__PURE__ */ jsxs11("div", { className: "hd-basev__body", children: [
      error || data?.error ? /* @__PURE__ */ jsx11("p", { className: "hd-notice hd-notice--bad", children: error || data?.error }) : null,
      !data && !error ? /* @__PURE__ */ jsx11("p", { className: "hd-note", children: S.loading }) : null,
      v && !v.rows.length ? /* @__PURE__ */ jsx11("p", { className: "hd-note", children: S.baseEmpty }) : null,
      v && v.rows.length ? /* @__PURE__ */ jsxs11("table", { className: "hd-basev__table", children: [
        /* @__PURE__ */ jsx11("thead", { children: /* @__PURE__ */ jsx11("tr", { children: v.columns.map((c2) => /* @__PURE__ */ jsx11("th", { title: c2.key, children: c2.label }, c2.key)) }) }),
        /* @__PURE__ */ jsx11("tbody", { children: v.rows.map((r) => /* @__PURE__ */ jsx11("tr", { children: v.columns.map((c2, i) => /* @__PURE__ */ jsx11("td", { children: c2.key === "file.name" || c2.key === "file.basename" ? /* @__PURE__ */ jsx11("button", { className: "hd-wikilink", onClick: () => onFollow(r.id), title: r.id, type: "button", children: r.name }) : /* @__PURE__ */ jsx11(CellView, { onFollow, value: r.cells[i] ?? null }) }, c2.key)) }, r.id)) })
      ] }) : null
    ] })
  ] });
}
function CellView({ value, onFollow }) {
  if (value === null || value === "" || Array.isArray(value) && !value.length) return /* @__PURE__ */ jsx11("span", { className: "hd-dim", children: "\u2014" });
  if (Array.isArray(value)) {
    return /* @__PURE__ */ jsx11("span", { className: "hd-fm__chips", children: value.map((x3, i) => /* @__PURE__ */ jsx11("span", { className: "hd-badge", children: /* @__PURE__ */ jsx11(LinkText, { onFollow, text: x3 }) }, i)) });
  }
  return /* @__PURE__ */ jsx11(LinkText, { onFollow, text: String(value) });
}

// src/components/people-lock.tsx
import { useCallback as useCallback4, useEffect as useEffect5, useRef as useRef2, useState as useState10 } from "react";
import { jsx as jsx12, jsxs as jsxs12 } from "react/jsx-runtime";
function usePeopleLock() {
  const [token, setToken] = useState10(null);
  const [left, setLeft] = useState10(0);
  const [busy, setBusy] = useState10(false);
  const [error, setError] = useState10("");
  const until = useRef2(0);
  const current2 = useRef2(null);
  const lock = useCallback4(() => {
    const t = current2.current;
    current2.current = null;
    until.current = 0;
    setToken(null);
    setLeft(0);
    if (t) void rt.rest("/people/lock", { method: "POST", body: { token: t } }).catch(() => void 0);
  }, []);
  useEffect5(() => {
    const timer2 = setInterval(() => {
      if (!current2.current) return;
      const ms = until.current - Date.now();
      if (ms <= 0) lock();
      else setLeft(Math.ceil(ms / 1e3));
    }, 1e3);
    return () => clearInterval(timer2);
  }, [lock]);
  const unlock = useCallback4(async (password) => {
    if (!password) {
      setError(S.enterPassword);
      return;
    }
    setBusy(true);
    try {
      const r = await rt.rest("/people/unlock", { method: "POST", body: { password } });
      current2.current = r.token;
      until.current = Date.now() + r.ttl_s * 1e3;
      setToken(r.token);
      setLeft(r.ttl_s);
      setError("");
    } catch (e) {
      setError(errInfo(e).message);
    } finally {
      setBusy(false);
    }
  }, []);
  return { token, left, busy, error, unlock, lock };
}
function PeopleLock({ state }) {
  const [asking, setAsking] = useState10(false);
  const input = useRef2(null);
  useEffect5(() => {
    if (asking) input.current?.focus();
  }, [asking]);
  useEffect5(() => {
    if (state.token) setAsking(false);
  }, [state.token]);
  if (state.token) {
    return /* @__PURE__ */ jsxs12("div", { className: "hd-plock", children: [
      /* @__PURE__ */ jsx12("span", { children: S.peopleOpen(`${Math.floor(state.left / 60)}:${pad2(state.left % 60)}`) }),
      /* @__PURE__ */ jsx12("button", { className: "hd-btn", onClick: state.lock, type: "button", children: S.lock })
    ] });
  }
  if (!asking) {
    return /* @__PURE__ */ jsxs12("button", { className: "hd-plock hd-plock__open", onClick: () => setAsking(true), title: S.peopleLockTitle, type: "button", children: [
      /* @__PURE__ */ jsx12(LockGlyph, {}),
      S.peopleLocked
    ] });
  }
  return /* @__PURE__ */ jsxs12(
    "form",
    {
      className: "hd-plock hd-plock--ask",
      onKeyDown: (e) => e.key === "Escape" && setAsking(false),
      onSubmit: (e) => {
        e.preventDefault();
        const v = input.current?.value ?? "";
        if (input.current) input.current.value = "";
        void state.unlock(v);
      },
      children: [
        /* @__PURE__ */ jsxs12("div", { className: "hd-lock__field", children: [
          /* @__PURE__ */ jsx12("input", { "aria-label": S.peoplePassword, autoComplete: "off", placeholder: S.password, ref: input, type: "password" }),
          /* @__PURE__ */ jsx12("button", { className: "hd-btn", disabled: state.busy, type: "submit", children: S.open })
        ] }),
        /* @__PURE__ */ jsx12("div", { className: "hd-lock__err", role: "alert", children: state.error })
      ]
    }
  );
}

// src/layout.ts
var COLS = ["left", "deck", "right"];
var DEFAULT_ORDER = {
  left: ["dday", "timeline", "week"],
  deck: ["brain", "papers", "concepts", "books", "chores"],
  right: ["todo", "mail"]
};
var DEFAULT_LAYOUT = { order: DEFAULT_ORDER, wl: null, wr: null, deckH: null, deckW: {} };
var DECK_W = { brain: 1.15, papers: 0.9, concepts: 0.9, books: 0.9, chores: 1 };
var LIMITS = { side: [220, 600], deckH: [120, 640], deckCol: 150 };
var clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v));
function placed(order, ids) {
  const known = new Set(ids);
  const seen = /* @__PURE__ */ new Set();
  const out = { left: [], deck: [], right: [] };
  for (const c2 of COLS) {
    for (const id of order?.[c2] ?? []) {
      if (known.has(id) && !seen.has(id)) {
        out[c2].push(id);
        seen.add(id);
      }
    }
  }
  for (const id of ids) {
    if (seen.has(id)) continue;
    const home = COLS.find((c2) => DEFAULT_ORDER[c2].includes(id)) ?? "right";
    out[home].push(id);
  }
  return out;
}
function move(order, id, to, before) {
  if (before === id) return order;
  const out = { left: [...order.left], deck: [...order.deck], right: [...order.right] };
  for (const c2 of COLS) out[c2] = out[c2].filter((x3) => x3 !== id);
  const at = before ? out[to].indexOf(before) : -1;
  if (at < 0) out[to].push(id);
  else out[to].splice(at, 0, id);
  return out;
}
function nudge(order, id, by) {
  const c2 = COLS.find((x3) => order[x3].includes(id));
  if (!c2) return order;
  const list = [...order[c2]];
  const i = list.indexOf(id);
  const j = i + by;
  if (j < 0 || j >= list.length) return order;
  [list[i], list[j]] = [list[j], list[i]];
  return { ...order, [c2]: list };
}
var deckWeight = (deckW, id) => deckW[id] ?? DECK_W[id] ?? 1;
function deckColumns(ids, deckW) {
  return ids.map((id) => `minmax(0, ${deckWeight(deckW, id).toFixed(3)}fr)`).join(" ");
}
function resizeDeck(deckW, a2, b, aPx, bPx, dx) {
  const wa = deckWeight(deckW, a2);
  const wb = deckWeight(deckW, b);
  const unit = (aPx + bPx) / (wa + wb);
  const na = Math.min(aPx + bPx - LIMITS.deckCol, Math.max(LIMITS.deckCol, aPx + dx));
  return { ...deckW, [a2]: na / unit, [b]: (aPx + bPx - na) / unit };
}

// src/components/layout-ui.tsx
import { createContext as createContext2, useContext as useContext2, useRef as useRef3 } from "react";
import { jsx as jsx13, jsxs as jsxs13 } from "react/jsx-runtime";
function Splitter({ axis, label, className, onStart, onDrag, onEnd, onReset }) {
  const from = useRef3(null);
  const stop = () => {
    if (from.current === null) return;
    from.current = null;
    document.documentElement.classList.remove("hd-resizing", `hd-resizing--${axis}`);
    onEnd();
  };
  return /* @__PURE__ */ jsx13(
    "div",
    {
      "aria-label": label,
      "aria-orientation": axis === "x" ? "vertical" : "horizontal",
      className: `hd-split hd-split--${axis}${className ? ` ${className}` : ""}`,
      onDoubleClick: onReset,
      onKeyDown: (e) => {
        const step = { ArrowLeft: -16, ArrowRight: 16, ArrowUp: -16, ArrowDown: 16 }[e.key];
        if (step === void 0 || axis === "x" !== (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
        e.preventDefault();
        onStart();
        onDrag(step);
        onEnd();
      },
      onLostPointerCapture: stop,
      onPointerDown: (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        from.current = axis === "x" ? e.clientX : e.clientY;
        document.documentElement.classList.add("hd-resizing", `hd-resizing--${axis}`);
        onStart();
      },
      onPointerMove: (e) => {
        if (from.current !== null) onDrag((axis === "x" ? e.clientX : e.clientY) - from.current);
      },
      onPointerUp: stop,
      role: "separator",
      tabIndex: 0,
      title: S.resizeTitle(label)
    }
  );
}
var DragContext = createContext2(null);
function Slot({ id, col, label, children, tail }) {
  const d = useContext2(DragContext);
  const over = d?.over && "id" in d.over && d.over.id === id ? d.over : null;
  const horizontal = col === "deck";
  const where = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return horizontal ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
  };
  return /* @__PURE__ */ jsxs13(
    "div",
    {
      className: `hd-slot${d?.dragging === id ? " is-dragging" : ""}${over ? over.after ? " is-drop-after" : " is-drop-before" : ""}`,
      "data-panel": id,
      onDragOver: (e) => {
        if (!d?.dragging) return;
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = "move";
        const after = where(e);
        if (!over || over.after !== after) d.hover({ id, after });
      },
      onDrop: (e) => {
        if (!d?.dragging) return;
        e.preventDefault();
        e.stopPropagation();
        d.drop(col, { id, after: where(e) });
      },
      children: [
        /* @__PURE__ */ jsx13(
          "button",
          {
            "aria-label": S.moveLabel(label),
            className: "hd-grip",
            draggable: true,
            onDragEnd: () => d?.end(),
            onDragStart: (e) => {
              e.dataTransfer.setData("application/x-hd-panel", id);
              e.dataTransfer.effectAllowed = "move";
              const box = e.currentTarget.parentElement;
              if (box) e.dataTransfer.setDragImage(box, 16, 14);
              d?.start(id);
            },
            onKeyDown: (e) => {
              const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
              if (!by) return;
              e.preventDefault();
              d?.nudge(id, by);
            },
            title: S.moveTitle(label),
            type: "button",
            children: /* @__PURE__ */ jsxs13("svg", { "aria-hidden": "true", className: "hd-ui", viewBox: "0 0 8 14", children: [
              /* @__PURE__ */ jsx13("circle", { cx: "2", cy: "2", r: "1" }),
              /* @__PURE__ */ jsx13("circle", { cx: "6", cy: "2", r: "1" }),
              /* @__PURE__ */ jsx13("circle", { cx: "2", cy: "7", r: "1" }),
              /* @__PURE__ */ jsx13("circle", { cx: "6", cy: "7", r: "1" }),
              /* @__PURE__ */ jsx13("circle", { cx: "2", cy: "12", r: "1" }),
              /* @__PURE__ */ jsx13("circle", { cx: "6", cy: "12", r: "1" })
            ] })
          }
        ),
        children,
        tail
      ]
    }
  );
}
function Zone({ col, className, style, inert, children }) {
  const d = useContext2(DragContext);
  const active = !!d?.over && "col" in d.over && d.over.col === col;
  return /* @__PURE__ */ jsx13(
    "div",
    {
      className: `${className}${active ? " is-drop-end" : ""}`,
      "data-zone": col,
      inert,
      onDragOver: (e) => {
        if (!d?.dragging) return;
        e.preventDefault();
        if (!active) d.hover({ col });
      },
      onDrop: (e) => {
        if (!d?.dragging) return;
        e.preventDefault();
        d.drop(col, null);
      },
      style,
      children
    }
  );
}

// src/app.tsx
import { jsx as jsx14, jsxs as jsxs14 } from "react/jsx-runtime";
var KNOWN = /* @__PURE__ */ new Set(["schedule", "week", "dday", "study", "podcast", "mail", "brain", "papers", "concepts", "books", "chores"]);
var SECTION_PANELS = ["dday", "brain", "papers", "concepts", "books", "chores", "mail"];
var SUN = "M8 5.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1";
var MOON = "M12.9 9.7A5.2 5.2 0 0 1 6.3 3.1 5.2 5.2 0 1 0 12.9 9.7z";
function useStored(key, fallback) {
  const [value, setValue] = useState11(() => rt.storage.get(key, fallback));
  const set2 = useCallback5((v) => {
    setValue(v);
    rt.storage.set(key, v);
  }, [key]);
  return [value, set2];
}
function useNow(ms) {
  const [now2, setNow] = useState11(() => /* @__PURE__ */ new Date());
  useEffect6(() => {
    const t = setInterval(() => setNow(/* @__PURE__ */ new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now2;
}
function Clock() {
  const d = useNow(1e3);
  return /* @__PURE__ */ jsxs14("div", { className: "hd-clock", children: [
    /* @__PURE__ */ jsxs14("div", { className: "hd-clock__time", children: [
      hm(d),
      /* @__PURE__ */ jsx14("span", { className: "hd-clock__sec", children: pad2(d.getSeconds()) })
    ] }),
    /* @__PURE__ */ jsxs14("div", { className: "hd-clock__date", children: [
      /* @__PURE__ */ jsx14("b", { children: S.clockDate(d) }),
      S.week(isoWeek(d))
    ] })
  ] });
}
function ago(ts, now2) {
  if (!ts) return "\u2014";
  const m2 = Math.round((now2.getTime() - ts) / 6e4);
  return m2 < 1 ? S.justNow : S.minutesAgo(m2);
}
function DashboardPage() {
  const [lang, setLang] = useState11(() => {
    setLanguage(rt.storage.get("language", "en"));
    return language();
  });
  const host2 = useTheme();
  const now2 = useNow(3e4);
  const [themePref, setThemePref] = useStored("theme", "auto");
  const theme = themePref === "auto" ? host2?.resolvedMode ?? "dark" : themePref;
  const [panels, setPanels] = useStored("panels", { left: "open", right: "open" });
  const [pane, setPane] = useStored("pane", "time");
  const [folded, setFolded] = useStored("folded", {});
  const [view, setView] = useStored("view", "brain");
  const [offByView, setOffByView] = useStored("off", {});
  const [mark, setMark] = useState11(null);
  const markFromDeck = (m2) => {
    setView("wiki");
    setReader(null);
    setMark(m2);
  };
  const [layout, setLayoutState] = useState11(() => ({ ...DEFAULT_LAYOUT, ...rt.storage.get("layout", {}) }));
  const layoutRef = useRef4(layout);
  const setLayout = useCallback5((f) => setLayoutState((l) => layoutRef.current = f(l)), []);
  const persistLayout = useCallback5(() => rt.storage.set("layout", layoutRef.current), []);
  const saveLayout = useCallback5((l) => {
    layoutRef.current = l;
    setLayoutState(l);
    rt.storage.set("layout", l);
  }, []);
  const grab = useRef4(null);
  const [dragging, setDragging] = useState11(null);
  const [dropAt, setDropAt] = useState11(null);
  const [hoverTitle, setHoverTitle] = useState11(null);
  const [visits, setVisits] = useState11([]);
  const reader = visits[visits.length - 1] ?? null;
  const setReader = useCallback5((n) => setVisits(n ? [n] : []), []);
  const [toast, setToast] = useState11(null);
  const [overrides, setOverrides] = useState11({});
  const toastTimer = useRef4(null);
  const say = useCallback5((msg, action, ms = 4500) => {
    setToast({ msg, action });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);
  const today = useQuery({ queryKey: ["hd", "today"], queryFn: () => rt.rest("/today"), refetchInterval: 6e4 });
  const serverLang = today.data?.language;
  useEffect6(() => {
    if ((serverLang === "en" || serverLang === "ko") && serverLang !== lang) {
      setLanguage(serverLang);
      rt.storage.set("language", serverLang);
      setLang(serverLang);
    }
  }, [serverLang, lang]);
  const cal = useQuery({ queryKey: ["hd", "calendar"], queryFn: () => rt.rest("/calendar?days=7"), refetchInterval: 6e4 });
  const todos = useQuery({ queryKey: ["hd", "todos"], queryFn: () => rt.rest("/todos"), refetchInterval: 18e4 });
  const people = usePeopleLock();
  const brainQ = useQuery({
    queryKey: ["hd", "graph", "brain", people.token ? "open" : "locked"],
    queryFn: async () => {
      if (!people.token) return rt.rest("/graph?view=brain");
      try {
        return await rt.rest("/graph/people", { method: "POST", body: { token: people.token } });
      } catch (e) {
        if (errInfo(e).code === "locked") people.lock();
        return rt.rest("/graph?view=brain");
      }
    },
    refetchInterval: 3e5
  });
  const wikiQ = useQuery({ queryKey: ["hd", "graph", "wiki"], queryFn: () => rt.rest("/graph?view=wiki"), refetchInterval: 3e5, enabled: view === "wiki" });
  const mediaQ = useQuery({ queryKey: ["hd", "media"], queryFn: () => rt.rest("/media"), refetchInterval: 12e4, enabled: view === "media" });
  const [mediaMoves, setMediaMoves] = useState11({});
  const brainModel = useMemo4(() => brainQ.data ? buildModel(brainQ.data, /* @__PURE__ */ new Date()) : null, [brainQ.data]);
  const wikiModel = useMemo4(() => wikiQ.data ? buildModel(wikiQ.data, /* @__PURE__ */ new Date()) : null, [wikiQ.data]);
  const model = view === "wiki" ? wikiModel : brainModel;
  const sections = today.data?.sections ?? {};
  const usage = useMemo4(() => usageRows(sections.usage), [sections.usage]);
  const evs = useMemo4(() => events(cal.data), [cal.data]);
  const taskItems = useMemo4(() => {
    return (todos.data?.items ?? []).map((t) => ({ ...t, ...overrides[t.id] })).filter((t) => !t.hidden);
  }, [todos.data, overrides]);
  const axis = useMemo4(() => todayAxis(evs, taskItems, usage, now2), [evs, taskItems, usage, now2]);
  const dd = useMemo4(() => ddays(sections.dday), [sections.dday]);
  const refetchTodos = useCallback5(() => queryClient.invalidateQueries({ queryKey: ["hd", "todos"] }), []);
  const todoApi = useMemo4(() => ({
    async add(title, extra) {
      try {
        await rt.rest("/todos", { method: "POST", body: { title, ...extra } });
        await refetchTodos();
      } catch (e) {
        say(S.addFailed(errInfo(e).message));
      }
    },
    async update(id, changes) {
      const local = {};
      if (changes.title) local.title = changes.title;
      if (changes.status) {
        local.status = changes.status;
        local.done = changes.status === "Completed";
      }
      if (changes.done !== void 0) {
        local.done = changes.done;
        local.status = changes.done ? "Completed" : "Next Action";
      }
      if ("priority" in changes) local.priority = changes.priority ?? null;
      if ("due" in changes) {
        local.due = changes.due ?? null;
        local.due_has_time = !!changes.due && changes.due.length > 10;
      }
      if ("project" in changes) local.project_ids = changes.project ? [changes.project] : [];
      if (changes.archived) local.hidden = true;
      setOverrides((o) => ({ ...o, [id]: { ...o[id], ...local } }));
      try {
        await rt.rest(`/todos/${encodeURIComponent(id)}`, { method: "PATCH", body: changes });
        await refetchTodos();
      } catch (e) {
        say(S.updateFailed(errInfo(e).message));
      } finally {
        setOverrides((o) => {
          const { [id]: _drop, ...rest } = o;
          return rest;
        });
      }
    },
    async remove(id, title) {
      setOverrides((o) => ({ ...o, [id]: { ...o[id], hidden: true } }));
      const unhide = () => setOverrides((o) => {
        const { [id]: _drop, ...rest } = o;
        return rest;
      });
      try {
        await rt.rest(`/todos/${encodeURIComponent(id)}`, { method: "DELETE" });
        await refetchTodos();
        unhide();
        say(S.trashed(title), {
          label: S.undo,
          run: () => void rt.rest(`/todos/${encodeURIComponent(id)}/restore`, { method: "POST" }).then(() => refetchTodos()).catch((e) => say(S.undoFailed(errInfo(e).message)))
        }, 8e3);
      } catch (e) {
        unhide();
        say(S.deleteFailed(errInfo(e).message));
      }
    }
  }), [refetchTodos, say]);
  useEffect6(() => {
    const onFocus = () => void refetchTodos();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refetchTodos]);
  const refetchMedia = useCallback5(() => queryClient.invalidateQueries({ queryKey: ["hd", "media"] }), []);
  const mediaData = useMemo4(() => mediaQ.data ? { ...mediaQ.data, items: mediaQ.data.items.map((m2) => mediaMoves[m2.id] ? { ...m2, status: mediaMoves[m2.id] } : m2) } : void 0, [mediaQ.data, mediaMoves]);
  const moveMedia = useCallback5(async (m2, status) => {
    setMediaMoves((x3) => ({ ...x3, [m2.id]: status }));
    try {
      await rt.rest("/media/status", { method: "POST", body: { id: m2.id, status, base: m2.hash } });
      await refetchMedia();
    } catch (e) {
      const info = errInfo(e);
      if (info.code === "conflict") say(S.mediaConflict, { label: S.reload, run: () => void refetchMedia() }, 8e3);
      else say(S.moveFailed(info.message));
    } finally {
      setMediaMoves((x3) => {
        const { [m2.id]: _drop, ...rest } = x3;
        return rest;
      });
    }
  }, [refetchMedia, say]);
  const openNode = useCallback5((n) => {
    setReader({ view: view === "wiki" ? "wiki" : "brain", id: n.id, slot: n.slot });
  }, [view]);
  const follow = useCallback5((target) => {
    if (/\.base$/i.test(target)) {
      setVisits((v) => [...v, { view: "wiki", id: target, slot: "concepts", kind: "base" }]);
      return;
    }
    const m2 = reader?.view === "wiki" ? wikiModel : brainModel;
    const t = target.toLowerCase();
    const n = m2?.nodes.find((x3) => x3.id.toLowerCase() === t) ?? m2?.nodes.find((x3) => x3.id.toLowerCase().split("/").pop() === t.split("/").pop()) ?? (m2 ? findByTitle(m2.nodes, target) : void 0);
    if (n) setVisits((v) => [...v, { view: reader?.view ?? "brain", id: n.id, slot: n.slot }]);
    else say(S.notInGraph(target));
  }, [reader, wikiModel, brainModel, say]);
  const openBrainTitle = useCallback5((title) => {
    const n = brainModel ? findByTitle(brainModel.nodes, title) : void 0;
    if (n) setReader({ view: "brain", id: n.id, slot: n.slot });
    else say(S.notFoundInGraph(title));
  }, [brainModel, say]);
  const refreshAll = async () => {
    try {
      await rt.rest("/refresh", { method: "POST" });
    } catch (e) {
      say(errInfo(e).message);
    }
    await queryClient.invalidateQueries({ queryKey: ["hd"] });
  };
  const refreshSection = (id) => async () => {
    try {
      await rt.rest(`/refresh?section=${encodeURIComponent(id)}`, { method: "POST" });
    } catch (e) {
      say(errInfo(e).message);
    }
    await queryClient.invalidateQueries({ queryKey: ["hd", "today"] });
  };
  const fold = useMemo4(() => {
    const sources = sourceMarks(today.data);
    sources.set("todo", [{
      key: "todo",
      bad: !!todos.data?.error,
      title: S.todoSource(todos.data?.connected ? todos.data.error ?? S.ok : S.notConnected)
    }]);
    return { folded, sources, toggle: (id) => setFolded({ ...folded, [id]: !folded[id] }) };
  }, [folded, setFolded, today.data, todos.data]);
  const off = offByView[view] ?? [];
  const toggleGroup = (id) => setOffByView({ ...offByView, [view]: off.includes(id) ? off.filter((x3) => x3 !== id) : [...off, id] });
  const google = cal.data?.google;
  const extras = Object.values(sections).filter((s) => !KNOWN.has(s.id));
  const leftOpen = panels.left !== "closed";
  const rightOpen = panels.right !== "closed";
  const panelEls = {
    dday: /* @__PURE__ */ jsx14(DdayHorizon, { dated: dd.dated, now: now2, undated: dd.undated }),
    timeline: /* @__PURE__ */ jsx14(
      Timeline,
      {
        notice: cal.data?.live ? null : cal.data?.notice,
        now: now2,
        podcast: podcastNext(sections.podcast),
        rows: axis,
        study: studyBlocks(sections.study),
        unplaced: (cal.data?.unplaced ?? []).filter((u) => u.section === "schedule").map((u) => ({ title: u.title, tone: u.tone ?? void 0 }))
      }
    ),
    week: /* @__PURE__ */ jsx14(WeekList, { evs, now: now2, unplaced: (cal.data?.unplaced ?? []).filter((u) => u.section === "week") }),
    brain: /* @__PURE__ */ jsx14(BrainChanges, { now: now2, onHover: setHoverTitle, onOpen: openBrainTitle, section: sections.brain }),
    papers: /* @__PURE__ */ jsx14(PapersMeter, { mark, now: now2, onMark: markFromDeck, onOpen: (id) => setReader({ view: "wiki", id, slot: "papers" }), onRefresh: refreshSection("papers"), p: papers(sections.papers), section: sections.papers }),
    concepts: /* @__PURE__ */ jsx14(ConceptsMeter, { c: concepts(sections.concepts), mark, onMark: markFromDeck, now: now2, onOpen: (id) => setReader({ view: "wiki", id, slot: "concepts" }), onRefresh: refreshSection("concepts"), section: sections.concepts }),
    books: /* @__PURE__ */ jsx14(ConceptsMeter, { c: concepts(sections.books), mark, onMark: markFromDeck, id: "books", noun: S.bookNoun, now: now2, onOpen: (id) => setReader({ view: "wiki", id, slot: "concepts" }), onRefresh: refreshSection("books"), section: sections.books, unit: S.unitBooks }),
    chores: /* @__PURE__ */ jsx14(Chores, { section: sections.chores }),
    todo: /* @__PURE__ */ jsx14(
      TodoList,
      {
        api: todoApi,
        connected: !!todos.data?.connected,
        error: todos.data?.error,
        items: taskItems,
        notice: todos.data?.notice,
        now: now2,
        onOpenBoard: () => setView("board")
      }
    ),
    mail: /* @__PURE__ */ jsx14(MailList, { now: now2, section: sections.mail }),
    ...Object.fromEntries(extras.map((s) => [`x:${s.id}`, /* @__PURE__ */ jsx14(GenericSection, { now: now2, section: s }, s.id)]))
  };
  if (today.data) {
    for (const id of SECTION_PANELS) if (!sections[id]) delete panelEls[id];
  }
  const label = (id) => S.panel[id] ?? sections[id.replace(/^x:/, "")]?.title ?? id;
  const order = placed(layout.order, Object.keys(panelEls));
  const dragApi = {
    dragging,
    over: dropAt,
    start: (id) => setDragging(id),
    end: () => {
      setDragging(null);
      setDropAt(null);
    },
    hover: setDropAt,
    drop: (col, target) => {
      if (dragging) {
        const rest = order[col].filter((x3) => x3 !== dragging);
        const i = target ? rest.indexOf(target.id) : -1;
        const before = i < 0 ? null : target.after ? rest[i + 1] ?? null : rest[i];
        saveLayout({ ...layout, order: move(order, dragging, col, before) });
      }
      setDragging(null);
      setDropAt(null);
    },
    nudge: (id, by) => saveLayout({ ...layout, order: nudge(order, id, by) })
  };
  const slots = (col) => order[col].map((id, i) => /* @__PURE__ */ jsx14(
    Slot,
    {
      col,
      id,
      label: label(id),
      tail: col === "deck" && i < order.deck.length - 1 ? /* @__PURE__ */ jsx14(
        Splitter,
        {
          axis: "x",
          className: "hd-split--deckcol",
          label: S.between(label(id), label(order.deck[i + 1])),
          onDrag: (dx) => {
            const b = grab.current;
            if (b) setLayout((l) => ({ ...l, deckW: resizeDeck(b.deckW, id, order.deck[i + 1], b.a, b.b, dx) }));
          },
          onEnd: persistLayout,
          onReset: () => saveLayout({ ...layout, deckW: {} }),
          onStart: () => {
            const box = (x3) => document.querySelector(`.hd-deck [data-panel="${CSS.escape(x3)}"]`)?.getBoundingClientRect().width ?? 200;
            grab.current = { deckW: layout.deckW, a: box(id), b: box(order.deck[i + 1]), size: 0 };
          }
        }
      ) : null,
      children: panelEls[id]
    },
    id
  ));
  const sideStyle = {
    ...layout.wl ? { "--hd-wl": `${layout.wl}px` } : {},
    ...layout.wr ? { "--hd-wr": `${layout.wr}px` } : {}
  };
  const sideSplit = (side) => /* @__PURE__ */ jsx14(
    Splitter,
    {
      axis: "x",
      className: `hd-split--${side}`,
      label: side === "l" ? S.timeWidth : S.workWidth,
      onDrag: (dx) => {
        const b = grab.current;
        if (b) setLayout((l) => ({ ...l, [side === "l" ? "wl" : "wr"]: Math.round(clamp(b.size + (side === "l" ? dx : -dx), LIMITS.side)) }));
      },
      onEnd: persistLayout,
      onReset: () => saveLayout({ ...layout, [side === "l" ? "wl" : "wr"]: null }),
      onStart: () => {
        const w = document.getElementById(side === "l" ? "hd-col-time" : "hd-col-work")?.getBoundingClientRect().width ?? 320;
        grab.current = { deckW: layout.deckW, a: 0, b: 0, size: w };
      }
    }
  );
  return /* @__PURE__ */ jsx14(FoldContext.Provider, { value: fold, children: /* @__PURE__ */ jsx14(DragContext.Provider, { value: dragApi, children: /* @__PURE__ */ jsxs14("div", { className: `hd${dragging ? " is-moving" : ""}`, lang, "data-left": leftOpen ? "open" : "closed", "data-pane": pane, "data-right": rightOpen ? "open" : "closed", "data-theme": theme, children: [
    /* @__PURE__ */ jsxs14("header", { className: "hd-top", style: sideStyle, children: [
      /* @__PURE__ */ jsx14(Clock, {}),
      /* @__PURE__ */ jsx14(DayRuler, { now: now2, rows: axis }),
      /* @__PURE__ */ jsxs14("div", { className: "hd-status", children: [
        /* @__PURE__ */ jsx14("span", { className: "hd-synced", title: S.lastSync, children: ago(today.dataUpdatedAt, now2) }),
        /* @__PURE__ */ jsx14("button", { "aria-label": S.refreshAll, className: "hd-iconbtn", onClick: () => void refreshAll(), title: S.refreshAll, type: "button", children: /* @__PURE__ */ jsxs14("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: [
          /* @__PURE__ */ jsx14("path", { d: "M13.2 8a5.2 5.2 0 1 1-1.5-3.7" }),
          /* @__PURE__ */ jsx14("path", { d: "M12.2 1.9v2.7H9.5" })
        ] }) }),
        /* @__PURE__ */ jsx14(
          "button",
          {
            "aria-label": S.resetLayout,
            className: "hd-iconbtn",
            disabled: JSON.stringify(layout) === JSON.stringify(DEFAULT_LAYOUT),
            onClick: () => saveLayout(DEFAULT_LAYOUT),
            title: S.resetLayoutTitle,
            type: "button",
            children: /* @__PURE__ */ jsxs14("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: [
              /* @__PURE__ */ jsx14("rect", { height: "11", rx: "1.5", width: "12", x: "2", y: "2.5" }),
              /* @__PURE__ */ jsx14("path", { d: "M6.5 2.5v11M6.5 8H14" })
            ] })
          }
        ),
        /* @__PURE__ */ jsx14("button", { "aria-label": S.toTheme(theme === "dark"), className: "hd-iconbtn", onClick: () => setThemePref(theme === "dark" ? "light" : "dark"), title: S.toTheme(theme === "dark"), type: "button", children: /* @__PURE__ */ jsx14("svg", { className: "hd-ui", viewBox: "0 0 16 16", children: /* @__PURE__ */ jsx14("path", { d: theme === "dark" ? SUN : MOON }) }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs14("div", { className: "hd-body", style: sideStyle, children: [
      /* @__PURE__ */ jsx14("aside", { "aria-label": S.timeColumn, className: "hd-col hd-col--time", id: "hd-col-time", children: /* @__PURE__ */ jsxs14(Zone, { className: "hd-col__inner", col: "left", inert: !leftOpen ? true : void 0, children: [
        today.isError ? /* @__PURE__ */ jsx14("p", { className: "hd-notice hd-notice--bad", children: errInfo(today.error).message }) : null,
        today.data?.errors?.length ? /* @__PURE__ */ jsx14("p", { className: "hd-notice hd-notice--bad", children: today.data.errors.join(" \xB7 ") }) : null,
        /* @__PURE__ */ jsx14(GoogleNotice, { google }),
        slots("left")
      ] }) }),
      /* @__PURE__ */ jsxs14("main", { className: "hd-center", children: [
        /* @__PURE__ */ jsxs14("div", { className: "hd-stage", children: [
          view === "media" ? /* @__PURE__ */ jsx14(
            MediaBoard,
            {
              data: mediaData,
              error: mediaQ.isError ? errInfo(mediaQ.error).message : "",
              loading: mediaQ.isLoading,
              onMove: (m2, st) => void moveMedia(m2, st),
              onOpen: (m2) => setReader({ view: "wiki", id: m2.id, slot: "papers", kind: "media" }),
              onRefresh: () => void refetchMedia(),
              onView: setView,
              view
            }
          ) : view === "board" ? /* @__PURE__ */ jsx14(Board, { api: todoApi, data: todos.data ? { ...todos.data, items: taskItems } : void 0, loading: todos.isLoading, now: now2, onRefresh: () => void refetchTodos(), onView: setView, view }) : /* @__PURE__ */ jsx14(
            GraphView,
            {
              error: (view === "wiki" ? wikiQ : brainQ).isError ? errInfo((view === "wiki" ? wikiQ : brainQ).error).message : "",
              external: view === "brain" ? hoverTitle : null,
              loading: (view === "wiki" ? wikiQ : brainQ).isLoading,
              mark,
              model,
              onMark: setMark,
              off,
              onOpen: openNode,
              lock: view === "brain" && (people.token || brainQ.data?.groups?.some((g) => g.locked)) ? /* @__PURE__ */ jsx14(PeopleLock, { state: people }) : null,
              onToggleGroup: toggleGroup,
              onView: setView,
              theme,
              view
            }
          ),
          reader?.kind === "base" ? /* @__PURE__ */ jsx14(
            BaseView,
            {
              note: reader,
              onBack: visits.length > 1 ? () => setVisits((v) => v.slice(0, -1)) : void 0,
              onClose: () => setReader(null),
              onFollow: follow
            },
            `${visits.length}:base:${reader.id}`
          ) : reader ? /* @__PURE__ */ jsx14(
            Reader,
            {
              note: reader,
              onBack: visits.length > 1 ? () => setVisits((v) => v.slice(0, -1)) : void 0,
              onClose: () => setReader(null),
              onFollow: follow,
              unlock: people.token
            },
            `${visits.length}:${reader.view}:${reader.id}`
          ) : null
        ] }),
        /* @__PURE__ */ jsxs14(
          Zone,
          {
            className: `hd-deck${layout.deckH ? " is-fixed" : ""}${order.deck.length ? "" : " is-empty"}`,
            col: "deck",
            style: { "--hd-deck-cols": deckColumns(order.deck, layout.deckW), ...layout.deckH ? { "--hd-deck-height": `${layout.deckH}px` } : {} },
            children: [
              /* @__PURE__ */ jsx14(
                Splitter,
                {
                  axis: "y",
                  className: "hd-split--deckh",
                  label: S.deckHeight,
                  onDrag: (dy) => {
                    const b = grab.current;
                    const room = (document.querySelector(".hd-center")?.getBoundingClientRect().height ?? 800) - 160;
                    if (b) setLayout((l) => ({ ...l, deckH: Math.round(clamp(b.size - dy, [LIMITS.deckH[0], Math.max(LIMITS.deckH[0], Math.min(LIMITS.deckH[1], room))])) }));
                  },
                  onEnd: persistLayout,
                  onReset: () => saveLayout({ ...layout, deckH: null }),
                  onStart: () => {
                    grab.current = { deckW: layout.deckW, a: 0, b: 0, size: document.querySelector(".hd-deck")?.getBoundingClientRect().height ?? 220 };
                  }
                }
              ),
              slots("deck")
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsx14("aside", { "aria-label": S.workColumn, className: "hd-col hd-col--work", id: "hd-col-work", children: /* @__PURE__ */ jsx14(Zone, { className: "hd-col__inner", col: "right", inert: !rightOpen ? true : void 0, children: slots("right") }) }),
      leftOpen ? sideSplit("l") : null,
      rightOpen ? sideSplit("r") : null,
      /* @__PURE__ */ jsxs14("div", { "aria-label": S.sidePanels, className: "hd-tabs", role: "tablist", children: [
        /* @__PURE__ */ jsx14("button", { "aria-selected": pane === "time", onClick: () => setPane("time"), role: "tab", type: "button", children: S.tabTime }),
        /* @__PURE__ */ jsx14("button", { "aria-selected": pane === "work", onClick: () => setPane("work"), role: "tab", type: "button", children: S.tabWork })
      ] }),
      /* @__PURE__ */ jsx14(
        "button",
        {
          "aria-controls": "hd-col-time",
          "aria-expanded": leftOpen,
          "aria-label": leftOpen ? S.hideTime : S.showTime,
          className: "hd-handle hd-handle--l",
          onClick: () => setPanels({ ...panels, left: leftOpen ? "closed" : "open" }),
          title: leftOpen ? S.hideTime : S.showTime,
          type: "button",
          children: /* @__PURE__ */ jsx14("svg", { className: "hd-ui", viewBox: "0 0 10 10", children: /* @__PURE__ */ jsx14("path", { d: "M6.5 1.5 3 5l3.5 3.5" }) })
        }
      ),
      /* @__PURE__ */ jsx14(
        "button",
        {
          "aria-controls": "hd-col-work",
          "aria-expanded": rightOpen,
          "aria-label": rightOpen ? S.hideWork : S.showWork,
          className: "hd-handle hd-handle--r",
          onClick: () => setPanels({ ...panels, right: rightOpen ? "closed" : "open" }),
          title: rightOpen ? S.hideWork : S.showWork,
          type: "button",
          children: /* @__PURE__ */ jsx14("svg", { className: "hd-ui", viewBox: "0 0 10 10", children: /* @__PURE__ */ jsx14("path", { d: "M3.5 1.5 7 5 3.5 8.5" }) })
        }
      )
    ] }),
    toast ? /* @__PURE__ */ jsxs14("div", { className: "hd-toast", role: "status", children: [
      /* @__PURE__ */ jsx14("span", { children: toast.msg }),
      toast.action ? /* @__PURE__ */ jsx14("button", { className: "hd-toast__action", onClick: () => {
        const run = toast.action.run;
        setToast(null);
        run();
      }, type: "button", children: toast.action.label }) : null
    ] }) : null
  ] }, lang) }) });
}
function GoogleNotice({ google }) {
  if (!google || google.connected) return null;
  return /* @__PURE__ */ jsxs14("p", { className: "hd-notice hd-notice--quiet", title: google.error ?? void 0, children: [
    S.googleNotice,
    " ",
    /* @__PURE__ */ jsx14("code", { children: google.sign_in })
  ] });
}

// src/design.css.ts
var DESIGN_CSS = `
/* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
   Hermes Dashboard: design mockup, second pass (calm). One file, no network.
   Every class is prefixed hd- and scoped under .hd, as the plugin's
   installStyles() will inject it.
   \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */

/* \u2500\u2500 1. Tokens \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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
  /* "\uBC14\uB010 \uB0A0" graph colours, today first */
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

/* \u2500\u2500 2. Base \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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

/* \u2500\u2500 3. Icons: service marks in small tinted tiles, monograms as the fallback \u2500\u2500 */
.hd-ic { --s: 16px; display: inline-grid; place-items: center; width: var(--s); height: var(--s); flex: none; border-radius: 4px;
  background: color-mix(in srgb, var(--ic, var(--hd-text-3)) 18%, transparent); color: color-mix(in srgb, var(--ic, var(--hd-text-3)) 72%, var(--hd-text)); position: relative; }
.hd-ic svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; }
.hd-ic svg .f { fill: currentColor; stroke: none; }
.hd-ic--mono { font-size: calc(var(--s) * .58); font-weight: 600; line-height: 1; }
.hd-ic.is-bad::after { content: ""; position: absolute; right: -3px; top: -3px; width: 7px; height: 7px; border-radius: 50%; background: var(--hd-bad); border: 1.5px solid var(--hd-bg); }
.hd-ui { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; flex: none; }

/* \u2500\u2500 4. Top bar: clock \xB7 day ruler \xB7 sources \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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

/* \u2500\u2500 5. Body grid and collapsible side columns \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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

/* \u2500\u2500 6. Section \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.hd-sec + .hd-sec { margin-top: 18px; }
.hd-sec__head { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 24px; padding-bottom: 7px; margin-bottom: 6px; border-bottom: 1px solid var(--hd-line); }
.hd-sec__head h2 { font-size: 13px; font-weight: 600; white-space: nowrap; }
.hd-sec__meta { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--hd-text-3); white-space: nowrap; min-width: 0; }
.hd-sec__meta b { font-weight: 500; color: var(--hd-text-2); }
/* a narrow panel cuts its header note short instead of running it into the next panel */
.hd-sec__toggle { flex: none; }
.hd-sec__note { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.hd-note { font-size: 12px; color: var(--hd-text-3); }

/* \u2500\u2500 7. Meter: fine ticks, filled to scale (the fill edge sits at exactly value \xF7 max) \u2500\u2500 */
.hd-meter { position: relative; height: 16px; flex: 1 1 auto; min-width: 0; }
.hd-meter__ticks { position: absolute; left: 0; right: 0; bottom: 0; height: 10px;
  -webkit-mask: repeating-linear-gradient(to right, #000 0 1px, transparent 1px 3px); mask: repeating-linear-gradient(to right, #000 0 1px, transparent 1px 3px); }
.hd-meter__mark { position: absolute; top: 0; width: 0; height: 0; margin-left: -3.5px; border: 3.5px solid transparent; border-top: 5px solid var(--hd-text-2); border-bottom: 0; }
.hd-meter__over { position: absolute; left: 0; bottom: 3px; height: 4px; min-width: 2px; border-radius: 1px; }
.hd-meter--plain { height: 10px; }

/* \u2500\u2500 9. Timeline \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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
/* the running event: the rail is filled to scale (elapsed \xF7 duration) */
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

/* \u2500\u2500 10. Rows shared by lists \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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

/* \u2500\u2500 11. D-day: one shared 90-day axis, then the list \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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

/* \u2500\u2500 12. TODO \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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

/* \u2500\u2500 13. Mail \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.hd-mail .hd-row { grid-template-columns: 22px minmax(0, 1fr) auto; align-items: start; padding: 3px 0; }
.hd-mail .hd-ic { --s: 22px; border-radius: 6px; margin-top: 2px; }
.hd-mail .hd-row__time { line-height: 20px; }

/* \u2500\u2500 14. Password field (the people lock) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.hd-lock__field { display: flex; gap: 6px; width: 100%; max-width: 236px; margin-top: 7px; }
.hd-lock__field input { height: 28px; padding: 0 10px; border-radius: 7px; background: var(--hd-raise); box-shadow: 0 0 0 1px var(--hd-line-2); min-width: 0; }
.hd-lock__field input:focus { box-shadow: 0 0 0 1px var(--hd-accent); }
.hd-lock__field .hd-btn { height: 28px; }
.hd-lock__err { font-size: 11px; line-height: 14px; color: var(--hd-bad); }
.hd-lock__err:empty { display: none; }

/* \u2500\u2500 15. Graph \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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

/* \u2500\u2500 16. Deck under the graph \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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

/* \u2500\u2500 17. Narrower windows \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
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
`;

// src/styles.ts
var EXTRA = `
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
/* reader: \uC18D\uC131 (frontmatter) */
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
`;
function installStyles() {
  if (typeof document === "undefined") return () => void 0;
  let el = document.getElementById("hermes-dashboard-style");
  if (!el) {
    el = document.createElement("style");
    el.id = "hermes-dashboard-style";
    document.head.appendChild(el);
  }
  el.textContent = DESIGN_CSS + EXTRA;
  return () => el?.remove();
}

// src/plugin.tsx
import { jsx as jsx15 } from "react/jsx-runtime";
var PATH = "/dashboard";
var plugin = {
  id: PLUGIN_ID,
  name: "Dashboard",
  description: "Today: schedule, a Notion task board, a knowledge graph over your notes with a reader, media notes and Today sections.",
  register(ctx) {
    ctx.onDispose(installStyles());
    setRuntime({
      rest: ctx.rest,
      storage: ctx.storage,
      openExternal: (url) => {
        if (/^https?:\/\//i.test(url)) void ctx.os?.openExternal?.(url);
      }
    });
    ctx.registerMany([
      {
        id: "page",
        area: ROUTES_AREA,
        data: { path: PATH, dock: "right" },
        render: () => /* @__PURE__ */ jsx15("div", { className: "hd-root", children: /* @__PURE__ */ jsx15(DashboardPage, {}) })
      },
      { id: "nav", area: SIDEBAR_NAV_AREA, order: 59, data: { codicon: "dashboard", label: "Dashboard", path: PATH } },
      {
        id: "open",
        area: PALETTE_AREA,
        data: { id: `${PLUGIN_ID}.open`, label: "Dashboard: Open", keywords: ["today", "dashboard", "graph", "board", "todo"], run: () => host.navigate(PATH) }
      }
    ]);
  }
};
var plugin_default = plugin;
export {
  plugin_default as default
};
