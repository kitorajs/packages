# Kitora packages

The compiled [Kitora](https://kitorajs.github.io) packages (`@kitora/*`), installable straight from GitHub. Each folder holds exactly what an npm release of that package would hold: built JavaScript, type declarations, the Tailwind CSS entry files, its README and LICENSE. No sources; those live in the Kitora repository.

> **Pre-release.** Kitora is not on npm yet and has no version numbers. Every push here is a *snapshot* of the library, named `snap-<date>-<source commit>` and tagged. APIs can still change between snapshots. When the library is stable it will be published to npm with versions, and these instructions will change.

## Install

pnpm only (see [Package managers](#package-managers)). Add the packages you use, plus their peers:

```bash
pnpm add "github:kitorajs/packages#path:/ui" "github:kitorajs/packages#path:/primitives" "github:kitorajs/packages#path:/theme" react react-dom
pnpm add -D tailwindcss @tailwindcss/vite
```

Then import as usual, `import { Button } from "@kitora/ui/button"`. pnpm records the snapshot's commit in your lockfile, so every install after that gets the same build.

Pin a snapshot instead of taking the newest one by putting its tag before `&path:`:

```bash
pnpm add "github:kitorajs/packages#snap-20261204-49dab59&path:/ui"
```

Inside a snapshot every `@kitora/*` package depends on the others at that same snapshot, so one install never mixes two builds of a package. Add every `@kitora/*` package of an app from the same snapshot: either all without a tag (then update them together, below), or all with the same tag.

**pnpm 11 and later** refuse git dependencies inside git dependencies unless the app allows it. Put this in the app's `pnpm-workspace.yaml` (create the file if there is none; pnpm 9 and 10 need nothing):

```yaml
blockExoticSubdeps: false
```

If the same app must also install with pnpm 9, which refuses a `pnpm-workspace.yaml` without a `packages` list, write the file as below and add `ignore-workspace-root-check=true` to `.npmrc` (else pnpm 9 asks for `-w` on every `pnpm add`). The starter ships both files.

```yaml
packages:
  - .
blockExoticSubdeps: false
```

A ready app to start from: [kitorajs/starter](https://github.com/kitorajs/starter) (Vite, React, Tailwind v4, TypeScript).

## Update

To move every `@kitora/*` package of an app to the newest snapshot together:

```bash
pnpm update "@kitora/*" --latest
```

With pinned tags, replace the tag in every `@kitora/*` entry of `package.json` with the new one (the same tag everywhere) and run `pnpm install`. The tags are listed under [Tags](https://github.com/kitorajs/packages/tags); the newest snapshot is the head of `main`.

## Packages

- [`@kitora/ai-chat`](ai-chat/) · [docs](https://kitorajs.github.io/docs/packages/ai-chat): Kitora's AI chat UI: a framework-free chat core (message tree with branches, stream folding, streaming-safe markdown, a pluggable adapter seam with a scripted fake) with React bindings and styled parts: transcript, composer with attachments and slash commands, tool-call cards, agent step traces, a context-usage meter, a model selector, citations, reasoning, artifacts panel, conversation list.
- [`@kitora/auth`](auth/) · [docs](https://kitorajs.github.io/docs/packages/auth): Kitora's auth and account UI: a framework-free core (adapter contract with a fake, password strength and policy, OTP model, backup codes, TOTP URIs, a QR encoder, sessions, roles and permissions, invites), a browser-behaviour layer (clipboard and file-save adapters), headless React hooks, and styled presets for sign in, sign up, password reset, two-step verification, email verification, account and security settings, roles and members, and creating a workspace (a form on the form engine, a dialog for the sidebar's workspace switcher, a first-run page).
- [`@kitora/charts`](charts/) · [docs](https://kitorajs.github.io/docs/packages/charts): Kitora's charts on plain SVG: line, area, bar (grouped, stacked, horizontal), combined, pie and donut, radar, radial bar, gauge, funnel, scatter, sparkline and heatmap, plus a ranked bars list in HTML, with axes, legends, crosshair tooltips, a table fallback, keyboard reading, SVG and PNG export and light and dark palettes.
- [`@kitora/chat`](chat/) · [docs](https://kitorajs.github.io/docs/packages/chat): Kitora's messaging and collaboration kit: a framework-free chat core (timeline grouping, reactions, mentions, receipts, a pluggable realtime adapter with a fake one for demos), anchored comment threads, an activity feed and an audit log with diffs, plus compact styled React parts.
- [`@kitora/collab`](collab/) · [docs](https://kitorajs.github.io/docs/packages/collab): Kitora's real-time collaboration primitives: presence with idle and away, live cursors, shared selection highlights, follow mode and an undo/redo history with time travel, over a transport-agnostic adapter (BroadcastChannel, in-memory, Yjs awareness).
- [`@kitora/collections`](collections/) · [docs](https://kitorajs.github.io/docs/packages/collections): Kitora's collection components: one headless collection model (items, sections, selection, disabled, typeahead, virtual window, async loading, trees) with APG-correct Listbox, Select, Combobox, MultiSelect, TagsInput, Menu, Menubar, ContextMenu, Toolbar, TreeView (drag to reorder, inline rename, and a FileTree preset of folders and files), TreeSelect and Cascader on it.
- [`@kitora/commerce`](commerce/) · [docs](https://kitorajs.github.io/docs/packages/commerce): Kitora's commerce kit: pricing tables with a billing toggle and comparison matrix, a cart with coupons and tax, a checkout flow with a card field that never stores data, order summaries and invoices, and a Calendly-style booking widget across time zones, on a framework-free core with pluggable adapters.
- [`@kitora/datagrid`](datagrid/) · [docs](https://kitorajs.github.io/docs/packages/datagrid): Kitora's headless, adapter-driven datagrid: providers, filters, sort, pagination, infinite scroll, layouts (table, cards, kanban, media grid), saved views, row reorder and the styled parts.
- [`@kitora/display`](display/) · [docs](https://kitorajs.github.io/docs/packages/display): Kitora's data display components: code blocks with a built-in highlighter, description lists, a JSON viewer, timelines, stat cards with sparklines, avatars with presence, person cards, badges, count badges and tags, a copy button, a carousel, a masonry layout that keeps reading order, accordion and tab variants, hints, hover cards and an image gallery on the overlay kit's Lightbox.
- [`@kitora/dnd`](dnd/) · [docs](https://kitorajs.github.io/docs/packages/dnd): Kitora's drag-and-drop kit: a framework-free engine, DOM sensors and presentation, trees, React bindings, styled presets, an HTML5 bridge and devtools.
- [`@kitora/dock`](dock/) · [docs](https://kitorajs.github.io/docs/packages/dock): Kitora's docking engine: an n-ary layout model with a pure reducer and size solver, the one SplitView splitter, tab groups, floating windows and popouts, and React bindings with styled parts.
- [`@kitora/editors`](editors/) · [docs](https://kitorajs.github.io/docs/packages/editors): Kitora's editors: a Tiptap rich-text editor (compact toolbar, bubble menu, slash commands, mentions, links, tables, code blocks, images, markdown import and export), a markdown editor with live preview, and a CodeMirror 6 code editor, with shortcuts on the keyboard kit.
- [`@kitora/feedback`](feedback/) · [docs](https://kitorajs.github.io/docs/packages/feedback): Kitora's feedback kit: toasts (queue, stacking, swipe, pause, undo, promise, dedupe, positions) with an imperative API and a provider, a notification inbox with a bell, banners and inline alerts (on the ui Alert primitive), progress, the stepper (Stepper parts, Steps and StepProgress), spinners, skeletons, empty states, result pages and a check list of results, on a framework-free core.
- [`@kitora/flow`](flow/) · [docs](https://kitorajs.github.io/docs/packages/flow): Kitora's node and flow editor: a framework-free graph core (ports, edges, viewport, layered auto-layout, connection rules, undo history, clipboard, JSON) with a React canvas on the dnd kit's activation and interactive-press rules and the keyboard kit's keymap (pan, zoom, pinch, drag, marquee, connect, snap and guides, keyboard) and styled minimap, controls and node cards.
- [`@kitora/form`](form/) · [docs](https://kitorajs.github.io/docs/packages/form): Kitora's form engine: a framework-free core, React bindings, the field catalog, auto forms, data sources, server validation, Yjs collaboration and devtools.
- [`@kitora/form-builder`](form-builder/) · [docs](https://kitorajs.github.io/docs/packages/form-builder): Kitora's visual form builder: a field palette, a drag-to-reorder canvas of live widgets, a properties panel (label, name, required, rules, options, conditions, default), sections and wizard steps, preview (in a chosen language, with each text's translation key in the properties panel), undo and redo, and export / import as the form engine's JSON definition rendered by AutoForm.
- [`@kitora/i18n`](i18n/) · [docs](https://kitorajs.github.io/docs/packages/i18n): Kitora's shared message catalog: typed per-kit namespaces with English defaults, locale bundles with fallback (de-AT → de → en), single-key overrides, {name} interpolation and Intl.PluralRules plurals, a nesting I18nProvider with no global state, and a locale-to-direction bridge to the theme kit.
- [`@kitora/keyboard`](keyboard/) · [docs](https://kitorajs.github.io/docs/packages/keyboard): Kitora's keyboard kit: a framework-free command registry, keybinding layers with user overrides, when-clauses, chords and sequences, conflict analysis, DOM dispatch, roving focus, React bindings, a VS Code-style shortcuts editor, a cheatsheet, palette rows and key hints.
- [`@kitora/maps`](maps/) · [docs](https://kitorajs.github.io/docs/packages/maps): Kitora's maps and location kit: a framework-free geo core (bounds, distance, clustering, routes, a geocoder adapter, an autocomplete state machine), a MapLibre engine seam, React parts (map, markers, popups, clusters, routes) and styled presets (location picker, address autocomplete).
- [`@kitora/overlay`](overlay/) · [docs](https://kitorajs.github.io/docs/packages/overlay): Kitora's overlay stack: a headless core, React bindings, styled presets, a router adapter and an imperative API.
- [`@kitora/pickers`](pickers/) · [docs](https://kitorajs.github.io/docs/packages/pickers): Kitora's date, time and colour pickers: typed-segment date and time fields, calendars (single, multiple, range), range presets, month, year, week and quarter pickers, datetime, a time-zone picker, an RRULE recurrence editor, a colour picker and an emoji picker, on a framework-free core with Intl locales and RTL.
- [`@kitora/primitives`](primitives/) · [docs](https://kitorajs.github.io/docs/packages/primitives): Kitora's own headless primitives: renderer-neutral state and maths (core), DOM behaviour (dom) and unstyled React parts (react), plus the behaviour stylesheet (state-attribute variants, enter and exit animations) the styled packages rely on.
- [`@kitora/scheduling`](scheduling/) · [docs](https://kitorajs.github.io/docs/packages/scheduling): Kitora's scheduling kit: an event calendar (month, week, day, agenda, resource timeline) with drag to move, resize and create, all-day lanes, overlap layout, time zones and RRULE expansion, plus a Gantt chart with dependencies, drag bars, zoom levels and a today line, on a framework-free core.
- [`@kitora/search`](search/) · [docs](https://kitorajs.github.io/docs/packages/search): Kitora's search and data tools: a framework-free search core (ranking, grouping, facets, highlight, recents), a visual query builder model (AND/OR groups, typed operators, JSON, evaluation), a CSV import pipeline (parse, map, validate), and styled React parts for each.
- [`@kitora/shell`](shell/) · [docs](https://kitorajs.github.io/docs/packages/shell): Kitora's application shell: a thin composition of @kitora/sidebar with a header (breadcrumbs, search, notifications, user menu), page header with tabs, a resizable inspector on the dock's SplitView, a status bar, a mobile drawer, and layout presets (sidebar, double sidebar, top nav, settings).
- [`@kitora/sidebar`](sidebar/) · [docs](https://kitorajs.github.io/docs/packages/sidebar): Kitora's application sidebar: a framework-free nav model (tree, sections, badges, active matching, moves, persisted state) with React bindings, resize on the dock's SplitView, drag reorder on the dnd kit, and styled ClickUp / Slack / Linear / VS Code / Notion-grade presets.
- [`@kitora/spreadsheet`](spreadsheet/) · [docs](https://kitorajs.github.io/docs/packages/spreadsheet): Kitora's spreadsheet grid in layers: a framework-free sheet model (addresses, a pluggable formula engine with dependency-ordered recalculation, selection, clipboard codecs, fill series, sort, undo), headless grid behaviour, unstyled React hooks, and styled compound parts (toolbar, formula bar, virtualised grid, status bar) with a preset built from them.
- [`@kitora/tabster`](tabster/) · [docs](https://kitorajs.github.io/docs/packages/tabster): Kitora's tabbed dock, a preset on @kitora/dock: panels, persistence adapters, group names, outliner, arrange overlay and keyboard handling.
- [`@kitora/task-list`](task-list/) · [docs](https://kitorajs.github.io/docs/packages/task-list): Kitora's headless, adapter-driven task lists: provider, list and kanban boards with drag, filters, saved views, bulk actions and the styled parts.
- [`@kitora/terminal`](terminal/) · [docs](https://kitorajs.github.io/docs/packages/terminal): Kitora's developer views: a terminal emulator view (ANSI colours, cursor, scrollback, input with history, pluggable session adapter), a virtualised log viewer (levels, filter, search, follow tail, JSON expansion), a split and unified diff viewer with word-level highlighting, and a JSON / YAML tree diff, on a framework-free core that stays fast at 100k lines.
- [`@kitora/theme`](theme/) · [docs](https://kitorajs.github.io/docs/packages/theme): Kitora's foundations and theming: OKLCH colour scales from one brand colour with contrast-checked foreground pairs, radius / spacing / type / density scales, a ThemeProvider (light, dark, system, per-subtree themes, density), CSS-variable and Tailwind exporters, a live theme designer and a WCAG contrast checker.
- [`@kitora/tour`](tour/) · [docs](https://kitorajs.github.io/docs/packages/tour): Kitora's onboarding kit: a framework-free tour machine (steps, progress, resume, route-aware), spotlight maths, checklist and announcement models, with headless React hooks and styled presets (tour popover on the overlay kit, beacons, coach marks, onboarding checklist, what's new); the stepper is re-exported from the feedback kit.
- [`@kitora/ui`](ui/) · [docs](https://kitorajs.github.io/docs/packages/ui): Kitora's styled components in the shadcn style, on @kitora/primitives and Tailwind v4, one entry per component, and the cn helper.
- [`@kitora/upload`](upload/) · [docs](https://kitorajs.github.io/docs/packages/upload): Kitora's files and media kit: a dropzone with validation, an upload queue on a pluggable (and chunked, resumable) adapter, an image cropper, avatar upload, a media library, and image, PDF, video and audio viewers.
- [`@kitora/whiteboard`](whiteboard/) · [docs](https://kitorajs.github.io/docs/packages/whiteboard): Kitora's whiteboard: an SVG infinite canvas (shapes, freehand, select / move / resize / rotate, groups, z-order, undo, SVG / PNG / JSON) on a framework-free pointer engine, plus a mind map and an org chart on the same camera and tree layout.
- [`@kitora/windows`](windows/) · [docs](https://kitorajs.github.io/docs/packages/windows): Kitora's floating window manager: a framework-free core (states, snapping, z-order, persistence) with DOM gestures, React bindings and macOS / Windows / neutral chrome presets.

Each package's README has its install line, its CSS imports and its entries. The [docs](https://kitorajs.github.io) show every component with its code.

## Package managers

These packages install with **pnpm** only: checked with pnpm 9.15, 10.33, 11.29 and 12.23 (11 and later with the setting above). npm, Yarn and Bun cannot install them from here, because each package is a folder inside the repository (`&path:/<folder>`) and only pnpm installs a folder of a git repository: npm 11 looks for a `package.json` at the repository root, Yarn 1 and Bun 1.4 read `path:/ui` as a branch name, and Yarn 4 blocks git repositories by default and, once allowed, can only install a workspace of a Yarn project. Use pnpm until the packages are on npm.

## This snapshot

- Snapshot: `snap-20261204-49dab59`
- Built from Kitora source commit `49dab59`
- Note: Icon-only colour mode switch: ModeToggle display="icons" with Kitora's tooltip (#62)

## Licence

MIT, see [LICENSE](LICENSE). The code the packages carry from other projects, and the licences of everything an install brings, are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
