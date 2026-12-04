# @kitora/theme

Kitora's foundations and theming. It builds OKLCH colour scales from one brand colour with contrast-checked text pairs, holds the radius, spacing, type and density scales, and runs light, dark, system and per-subtree themes. It also holds design languages: a whole look (tokens, component style slots and layout presets) that every `@kitora/ui` component follows and that switches live.

How design languages work, with live examples: the gallery page `/kits/theme/guide` (source `src/kit/theme/docs/guide.mdx`). Every other theme demo is under `/kits/theme`.

## Entries

| Entry | What it holds | Imports |
|---|---|---|
| `@kitora/theme/core` | Plain data and maths, no DOM and no React: colour (OKLCH, parsing, gamut mapping), WCAG contrast, `ensureContrast` and `ensureContrastOnTint`, scales, `buildTheme`, the CSS, Tailwind and JSON exporters, direction, and design languages (`DesignLanguage`, `SLOT_SCHEMA`, `validateLanguage`, the registry, the seven built-ins, layout presets). | nothing |
| `@kitora/theme/dom` | Theme storage, scheme sources, applying a theme to `<html>`, export actions, direction on the document, and the design-language adapter (`languageCss`, `slotDeclarations`, `applyLanguageToElement`, `languageBootScript`). | `core` |
| `@kitora/theme/react` | `ThemeProvider`, `ThemeScope`, `useTheme`, `useContrast`, `useThemeDesigner`, `DirectionProvider`, `LanguageProvider`, `LanguageScope`, `useLanguage`, `useLayout`, `useSavedLanguages`. | `core`, `dom` |
| `@kitora/theme/ui` | Styled parts: `ModeToggle`, `DensityToggle`, `ContrastChecker`, `ThemeDesigner`, `ThemeCustomizer`, `LanguagePreview` and their pieces. | all of the above, `@kitora/ui` |
| `@kitora/theme` | The four layers through one barrel. | all |

Use only the entry you need: `core` in a build script, `react` with your own markup, `ui` for the ready-made panels.

## Quick start

Wrap the app once. `ThemeProvider` owns light, dark and density, and takes the language props too:

```tsx
import { ThemeProvider } from "@kitora/theme/react"

export function App({ children }: { children: React.ReactNode }) {
  return <ThemeProvider defaultMode="system">{children}</ThemeProvider>
}
```

If light and dark live elsewhere (your own toggle, next-themes), use `LanguageProvider` for the language alone. Either provider remembers the choice in `localStorage`. The provider renders the active language's stylesheet only (inline, so it is in the server HTML); another language's comes when it is picked, and a `LanguageScope` in another language brings its own. Put `themeInitScript({ storageKey, defaultMode })` from `@kitora/theme/dom` at the top of `<head>` (the same options as the provider) so a hard load does not flash the default first: before the first paint it sets the stored mode (a stored dark choice paints dark on the first frame), the density and the language, and installs the copy of the language's stylesheet that a root provider keeps in storage (`<key>:css`; a `target="scope"` provider keeps none). It is built from the provider's own storage keys, so the two cannot drift; `languageBootScript(key)` is its language half alone. A site that ships a language's stylesheet in its own CSS file (`languageCss([KITORA_LANGUAGE])` written into it at build time, fetched once and cached for every page) passes `linkedLanguages={["kitora"]}`: while a linked language is active the provider renders no inline stylesheet and keeps no boot copy for it, and a `LanguageScope` that names it by id renders none either.

The light / dark / system switch is `ModeToggle` from `@kitora/theme/ui`. In a top bar use its icon form, a sun, a moon and a monitor as tall as the bar's icon buttons and avatar, each named by Kitora's tooltip:

```tsx
import { ModeToggle } from "@kitora/theme/ui"

<ModeToggle display="icons" />
```

Every generated theme carries the sidebar's tokens (`--sidebar`, `--sidebar-foreground`, `--sidebar-border` and the shadcn-named `--sidebar-primary`, `-primary-foreground`, `-accent`, `-accent-foreground`, `-ring`; `SIDEBAR_TOKENS`), derived from its own surfaces: the sidebar is 55% `muted` over the background (`SIDEBAR_MUTED_MIX`), its text, fill, accent, border and ring the page's. So a brand, a tinted neutral or a language that paints its own surfaces reaches `@kitora/sidebar` in light and dark; pass one in `buildTheme`'s overrides (`{ dark: { sidebar: … } }`) to set it yourself. Every exporter and the language stylesheets write them.

Let people pick a language:

```tsx
import { useLanguage } from "@kitora/theme/react"

function LanguagePicker() {
  const { language, setLanguage, choices } = useLanguage()
  return (
    <select value={language.id} onChange={(e) => setLanguage(e.target.value)}>
      {choices.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
    </select>
  )
}
```

Languages load on demand. Only Kitora's data is in an app's first load: the six other built-ins are offered through loaders, so `choices` lists all seven while `languages` holds the ones loaded so far. `setLanguage(id)` loads a language first and keeps the current one on screen until it is ready; `await loadLanguage(id)` fetches one without switching (to read its data, or ahead of a pick). An app's own languages can load the same way: `registry.registerLoader({ id, label, load: () => import("./brand-language").then((m) => m.BRAND) })`. To have every built-in's data up front instead, pass `createLanguageRegistry(BUILTIN_LANGUAGES)`.

Add your own language: start from a built-in, change the slots you care about, and register it on a registry before you pass it to the provider.

```tsx
import { builtinLanguageRegistry, KITORA_LANGUAGE, type DesignLanguage } from "@kitora/theme/core"

const PILL: DesignLanguage = {
  ...KITORA_LANGUAGE,
  id: "pill",
  label: "Pill",
  slots: { ...KITORA_LANGUAGE.slots, button: { ...KITORA_LANGUAGE.slots.button, corner: { px: 999 } } },
}
const languages = builtinLanguageRegistry()
languages.register(PILL) // throws with every problem listed if the language is not valid

// <ThemeProvider languages={languages}> … </ThemeProvider>
```

Show part of a page in another language with `<LanguageScope language="macos">`. Its menus, popovers and dialogs keep that language. Given the id of a language that is not loaded yet, the scope loads it and shows the surrounding language until then; pass the data (`language={MACOS_LANGUAGE}`) to have it in the server-rendered HTML.

Every input-like control and button shares one corner, and every card, popover, menu, dialog and drawer another: a slot's corner may name a role, `{ role: "control" }` or `{ role: "surface" }`, instead of a value of its own, and the `base` slot holds the two values (`base.control`, `base.surface`). Kitora's controls (button, input, textarea, select, toggle, OTP field, the tab track, menubar, navigation trigger, the calendar's cells, menu rows) and surfaces (card, popover, menu, dialog, drawer, command, alert, toolbar, the navigation popup) all name their role, so controls of one height always have one corner and a language changes all of them in one place. Kitora's are 6px for controls (the `sm` step of an 8px base radius: clearly rectangular at 32px, at every size) and 10px for surfaces (1.25 times the base, so a menu's 4px padding nests its 6px rows); parts nested inside a control (a tab inside its track, a menubar title) are 4px. Two guards keep it so: a test renders every control in Kitora and fails when two of one height have different corners, and `task components:smoke` (every component page) and `task form:smoke` (every form route) do the same on the real pages. A language that really differs gives a slot a fixed corner of its own (the six other built-ins do). The adapter writes the role's value into each slot's variable, so a role adds no variable of its own; the ThemeCustomizer offers it as "shared corner".

The `base` slot reaches every part that has no slot of its own, through the page's own scales instead of per component: `radius` sets the base radius every `rounded-*` class is a multiple of (`{ scale: 1 }` keeps the page's, `{ px: 0 }` squares every corner), and `shadows` swaps the whole Tailwind shadow scale (`host` keeps the page's; `crisp`, `tonal`, `bevel`, `flat`). For the shadows to follow, route your theme's shadow variables through the adapter's: `--shadow-sm: var(--dk-base-shadow-sm, <your value>)` for each of `xs`, `sm`, `md`, `lg`, `xl` and `2xl` (Kitora's `src/styles.css` does).

The `list` slot styles the kits' rows that are not menus (the collections `TreeView` and `TreeSelect`, task-list rows, the tabster outliner, the feedback inbox, and the gallery's navigation): the row `corner`, how a selected row is drawn (`selection`: `kit`, `tint`, `neutral`, `solid` or `inverse`) and the row under the pointer (`hover`: `kit`, `muted`, `accent` or `none`). The `chip` slot styles chips and keys (the display kit's `Tag`, `StatusBadge` and trend pills, the collections chips, the ui `FilterBar` chips, the keyboard kit's `Kbd`): the `shape` (`kit`, `pill` or `square`), the key caps (`key`: `kit`, `flat`, `raised` or `bevel`) and a tinted pill's text (`toneText`: `kit`, or `ink` for the text colour). In both, `kit` means each part keeps its own look: Kitora's rows and chips differ by part, so Kitora writes nothing for them.

The `table` slot's `kits` field says whether the kits' own tables follow the slot. `@kitora/ui/table` always reads `--dk-table-*`; the data grid has a look of its own (lighter row rules, a softer hover, a brand-tinted selection), so it reads copies, `--dk-table-kit-head-h`, `-head-weight`, `-divider`, `-hover`, `-selected` (and `-selected-pinned`, the same colour made opaque over the card for a sticky cell) and `-stripe`, whose fallbacks are its own look. With `kits: "kit"` (Kitora) the adapter writes `initial` into the copies and the grid keeps its look; with `kits: "slot"` (every other built-in) it writes the slot's values and the grid follows the language. A language saved before the field existed loads as `kit`. The `card` slot's `kits` field does the same for the kits' own cards: the upload kit's queue, library, PDF viewer and audio player panels and its media tiles read `--dk-card-kit-radius`, `-bg` and `-edge` (the tiles the corner and edge only), falling back to their own `rounded-lg border bg-card`. The upload kit's progress bars read the `progress` slot directly, as ui's `Progress` does, since Kitora's progress values are the bars' own (4px, fully rounded, `muted` track, `primary` fill; the success, error and muted fills keep their colours).

The `bubble` slot styles message bubbles (ui's `Bubble`, which the ai-chat and chat kits' messages draw through): the `shape` (`kit`, the page's `2xl` radius, so it follows the `base` slot; `round`, 18px; or `square`, tail included), the `tail` on the sender's side (`kit`, the page's `md` radius; `none`; or `soft`, half the corner) and one's `own` bubble's fill (a default bubble on the inline end: `kit`, its own muted grey; `primary` with the primary foreground; `tinted`, a 12% brand tint; or `muted`). The adapter writes `--dk-bubble-radius`, `--dk-bubble-tail-radius`, `--dk-bubble-own-bg` and `--dk-bubble-own-fg`; Kitora is `kit` throughout and writes `initial`, so the bubble keeps its own look. macOS and GNOME draw round bubbles with one's own in the primary colour (macOS with a soft tail, GNOME with none), Windows 11 and Material keep the base corner with a tinted own bubble (Windows with no tail), Retro and Terminal square them.

The third layer, a layout preset (`layout` names one; `layoutFor(language)` or `useLayout()` reads it), tells the app-frame kits how to lay out: the windows kit's chrome (`windowChrome`: `neutral`, `mac`, `windows`, `material`, `gnome`, `retro` or `terminal`) and where its toolbar goes, the shell's header placement, the sidebar's surface and active row, a dock or a taskbar, the navigation as a sidebar or an icon rail (`navigation`), a status line along the bottom (`statusBar`) and where the header's title sits (`headerTitle`). Each built-in names its own: `kitora`, `macos-titlebar`, `windows-titlebar`, `material-appbar`, `gnome-headerbar`, `retro-titlebar`, `terminal-statusline`. The kits never import the theme kit; the app reads the preset and passes each value on (`/kits/theme/guide` shows how).

The `calendar` slot styles `@kitora/pickers`: the day cell's size (`cell`), the corner of period cells and time rows (`cellCorner`), the selected fill (`selected`) and shape (`selectedShape`: `circle`, `square` or `rounded`), how today is marked (`today`: `ring`, `dot`, `bold` or `accent`), the range band (`rangeBand`: `band`, `pill` or `none`), the weekday letters (`weekdayCase`: `upper` or `title`), where the caption sits (`header`: `centered` or `start`) and the time rows' height (`timeItemHeight`). The picker's field, popover, phone sheet and buttons read the `input`, `popover`, `drawer` and `button` slots.

The `code` slot colours highlighted code: every code display through the highlighting seam (the display kit's `CodeBlock` and `CodeTabs`, the editors' `HighlightedCode`, markdown preview and rich-text code blocks, ai-chat's code blocks) and the editors' CodeMirror editor, which reads the same colours. `palette` is `kit` (Kitora's own token colours: the adapter writes `initial` and each display keeps its classes) or a palette after a platform's editor, `github`, `xcode`, `vscode`, `material`, `adwaita`, `retro` or `terminal`, each a light and a dark set fitted to 4.5:1 on its language's surfaces; `comments` is `italic` or `normal`. The adapter writes `--dk-code-<kind>` for every token kind (`CODE_COLOR_KINDS`) and `--dk-code-comment-style`; the colours are `CODE_PALETTE_COLORS` in `@kitora/theme/dom`.

## Rules this package keeps

- `core` imports nothing renderer-specific: no DOM types, no React, no CSS. A test (`src/__tests__/language.test.ts`) compiles it without them.
- A language is data. A colour is always a token reference, and the CSS an enum needs lives in the DOM adapter.
- With no language chosen, or with `kitora`, every component looks exactly as it did before languages existed: components read `var(--dk-<slot>-<field>, <old value>)`, and `kitora` writes those same values.
- Every built-in fills every slot field, and every variable a component reads is written by every built-in, in light and dark. The contrast tests check text at 4.5:1 and state edges at 3:1 in every built-in.
- Every built-in sets every slot in its own literal, with no spread from another language, and names its own layout preset; a test reads `languages.ts` to keep it so.
- A language saved or exported before a slot or a field existed loads with Kitora's values for what it lacks (`tryCompleteLanguage`), in the saved-languages store, the customizer's import and the DOM adapter.
- `task languages:smoke` opens a fixed set of pages in every built-in language, light and dark, with axe and a sideways-scroll check.
