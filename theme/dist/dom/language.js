import { formatOklch } from "../core/color.js";
import { RADIUS_MULTIPLIERS } from "../core/scales.js";
import { COLOR_TOKENS, SCHEMES, buildTheme } from "../core/theme.js";
import { CONTROL_SIZES, SELECT_SIZES, SWITCH_SIZES, TOGGLE_SIZES } from "../core/language.js";
import { tryCompleteLanguage } from "../core/languages.js";
import { CODE_COLOR_KINDS, CODE_PALETTE_COLORS } from "./code.js";
//#region src/dom/language.ts
/** The attribute that names the active language, on <html> or on a scope element. */
const LANGUAGE_ATTRIBUTE = "data-language";
/** Prefix of every slot variable (`--dk-button-h-md`). Components name these; the guard test pins both sides. */
const SLOT_VAR_PREFIX = "--dk-";
/** Id of the `<style>` a host installs with {@link languageCss} (the React layer renders it inline). */
const LANGUAGE_STYLE_ID = "kitora-languages";
/** The system UI face per platform, then the generic `system-ui` (what macOS and Windows 11 apps use). */
const SYSTEM_FONT = "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Segoe UI Variable Text\", \"Segoe UI\", system-ui, sans-serif";
/** Windows 11's UI face first, then the system face (so a Mac shows SF rather than a fallback serif). */
const WINDOWS_FONT = "\"Segoe UI Variable Text\", \"Segoe UI Variable\", \"Segoe UI\", system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
const MONO_FONT = "\"Geist Mono Variable\", ui-monospace, \"SF Mono\", Menlo, monospace";
/** Kitora's own face, as src/styles.css's `--font-sans`; used in a scope when the host's could not be captured. */
const BRAND_FONT = "'Geist Variable', sans-serif";
/**
* Captures of the host's own values, declared on `:root`. A custom property whose value is `var(--x)` is
* resolved where it is declared, so these hold the host's tokens and font as <html> has them (a theme
* lab's inline overrides included) even after a language replaces `--primary` lower down. A `host`
* language inside a scope reads them back, which is how a Kitora column inside a macOS page shows the
* page's real Kitora colours.
*/
const HOST_PREFIX = "--dk-host-";
const HOST_FONT = `${HOST_PREFIX}font`;
/** The page's own base radius, captured on `:root` (a theme lab's inline `--radius` included) so a language's `base.radius` can scale it. */
const HOST_RADIUS = `${HOST_PREFIX}radius`;
const px = (n) => `${n}px`;
const rem = (n) => `${n / 16}rem`;
/**
* A size given at the default density, in units of the theme's spacing step (4px at compact), so a
* density change (a bigger `--spacing`) scales every language's controls as it scales Kitora's.
*/
const spaced = (n) => `calc(var(--spacing) * ${n / 4})`;
/**
* A radius step as src/styles.css's `@theme inline` formula, `calc(var(--radius) * <multiplier>)`, written out rather
* than `var(--radius-<name>)`: those tokens are resolved once where they are declared (the root), so inside a ThemeScope
* with its own `--radius` they would keep the page's corners, while Tailwind's `rounded-<name>` (inlined) follows the scope.
*/
const fixedCorner = (c) => "px" in c ? px(c.px) : `calc(var(--radius) * ${"scale" in c ? c.scale : RADIUS_MULTIPLIERS[c.radius]})`;
/**
* A slot's corner as CSS: its own value, or the base slot's value for the role it names (`{ role: "control" }` → `base.control`), written
* out where the slot is declared, so a role costs no variable of its own and follows the nearest `--radius` like every other corner.
*/
const cornerIn = (base) => (c) => fixedCorner("role" in c ? base[c.role] : c);
/** `none` → transparent; a token → `var(--token)`, see-through via `color-mix` (as Tailwind's `bg-x/30`). */
const paint = (f) => f === "none" ? "transparent" : f.alpha === void 0 ? `var(--${f.token})` : `color-mix(in oklab, var(--${f.token}) ${Math.round(f.alpha * 100)}%, transparent)`;
/** A fill laid over the card colour as one opaque colour (a sticky table cell must not let the cells it covers show through). */
const paintOverCard = (f) => f === "none" ? "var(--card)" : f.alpha === void 0 ? `var(--${f.token})` : `color-mix(in oklab, var(--${f.token}) ${Math.round(f.alpha * 100)}%, var(--card))`;
const NO_SHADOW = "0 0 #0000";
/** A calendar day is this much smaller than its cell (2px each side), so a range band behind it stays one continuous strip. */
const CALENDAR_DAY_INSET = 4;
/** The classic 3D bevel (`elevation: "bevel"`): an outset edge for buttons and raised surfaces, framed for floating ones; sunken for small controls. */
const BEVEL_OUT = "inset 1px 1px 0 0 rgb(255 255 255 / 0.7), inset -1px -1px 0 0 rgb(0 0 0 / 0.55), inset 2px 2px 0 0 rgb(255 255 255 / 0.25), inset -2px -2px 0 0 rgb(0 0 0 / 0.25)";
const BEVEL_FRAME = "inset 1px 1px 0 0 rgb(255 255 255 / 0.7), inset -1px -1px 0 0 rgb(0 0 0 / 0.55), inset 2px 2px 0 0 rgb(255 255 255 / 0.25), inset -2px -2px 0 0 rgb(0 0 0 / 0.25), 0 0 0 1px rgb(0 0 0 / 0.6)";
const BEVEL_SUNK = "inset 1px 1px 0 0 rgb(0 0 0 / 0.55), inset -1px -1px 0 0 rgb(255 255 255 / 0.7)";
/** A field's edge per bevel: flat, a faint recess (macOS), or the classic sunken bevel (Retro). */
const FIELD_BEVEL = {
	none: NO_SHADOW,
	inset: "inset 0 1px 1px 0 rgb(0 0 0 / 0.10)",
	sunken: BEVEL_SUNK
};
/** Button shadows per elevation, by the variant group that wears them (Kitora's `soft` values are the classes it had). */
const BUTTON_SHADOWS = {
	none: {
		solid: NO_SHADOW,
		quiet: NO_SHADOW,
		outline: NO_SHADOW,
		danger: NO_SHADOW
	},
	soft: {
		solid: "inset 0 1px 0 0 oklch(1 0 0/0.10),0 1px 2px 0 rgb(0 0 0/0.08)",
		quiet: "inset 0 1px 0 0 oklch(1 0 0/0.04),0 1px 1px 0 rgb(0 0 0/0.04)",
		outline: "0 1px 1px 0 rgb(0 0 0/0.03)",
		danger: "inset 0 1px 0 0 oklch(1 0 0/0.10),0 1px 2px 0 rgb(0 0 0/0.10)"
	},
	raised: {
		solid: "inset 0 0.5px 0 0 oklch(1 0 0/0.35),0 0 0 0.5px rgb(0 0 0/0.12),0 1px 2px 0 rgb(0 0 0/0.18)",
		quiet: "inset 0 0.5px 0 0 oklch(1 0 0/0.25),0 0 0 0.5px rgb(0 0 0/0.14),0 1px 1.5px 0 rgb(0 0 0/0.12)",
		outline: "0 0 0 0.5px rgb(0 0 0/0.10),0 1px 1.5px 0 rgb(0 0 0/0.12)",
		danger: "inset 0 0.5px 0 0 oklch(1 0 0/0.35),0 0 0 0.5px rgb(0 0 0/0.12),0 1px 2px 0 rgb(0 0 0/0.18)"
	},
	bevel: {
		solid: BEVEL_OUT,
		quiet: BEVEL_OUT,
		outline: BEVEL_OUT,
		danger: BEVEL_OUT
	}
};
/** A gentle top-lit sheen over the fill; it only lightens and darkens a few percent, so label contrast holds. */
const BUTTON_SHEEN = {
	flat: "none",
	gradient: "linear-gradient(to bottom, rgb(255 255 255 / 0.14), rgb(255 255 255 / 0) 55%, rgb(0 0 0 / 0.04))"
};
const TABS_SELECTED_SHADOW = {
	none: NO_SHADOW,
	soft: "0 1px 2px 0 rgb(0 0 0 / 0.06), 0 1px 3px 0 rgb(0 0 0 / 0.05)",
	raised: "0 0 0 0.5px rgb(0 0 0 / 0.08), 0 1px 2px 0 rgb(0 0 0 / 0.18)",
	bevel: BEVEL_OUT
};
/** A pressed toggle's lift: as a selected tab's, except a bevelled one is pressed in (sunken), not raised. */
const TOGGLE_PRESSED_SHADOW = {
	...TABS_SELECTED_SHADOW,
	bevel: BEVEL_SUNK
};
/**
* A 1px edge drawn inside a box as the first shadow layer, so nothing moves (a toggle has no border to colour). No edge
* leaves the shadow exactly as it was: even a transparent extra layer changes how Chrome smooths a rounded corner.
*/
const withInsetEdge = (edge, shadow) => edge === "none" ? shadow : shadow === NO_SHADOW ? `inset 0 0 0 1px ${paint(edge)}` : `inset 0 0 0 1px ${paint(edge)}, ${shadow}`;
const MENU_SHADOW = {
	none: NO_SHADOW,
	soft: "0 2px 4px -1px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.06)",
	raised: "0 10px 30px -6px rgb(0 0 0 / 0.28), 0 0 0 0.5px rgb(0 0 0 / 0.10)",
	bevel: BEVEL_FRAME
};
/** A small control's lift (checkbox box, radio circle): a hairline, or a visible raised edge with a short drop. */
const CONTROL_SHADOW = {
	none: NO_SHADOW,
	soft: "0 1px 1px 0 rgb(0 0 0 / 0.05)",
	raised: "0 0 0 0.5px rgb(0 0 0 / 0.14), 0 1px 1px 0 rgb(0 0 0 / 0.14)",
	bevel: BEVEL_SUNK
};
/** A switch thumb's shadow per elevation: none, a hairline drop, or the macOS lifted knob. */
const THUMB_SHADOW = {
	none: NO_SHADOW,
	soft: "0 1px 1px 0 rgb(0 0 0 / 0.12)",
	raised: "0 0 0 0.5px rgb(0 0 0 / 0.08), 0 2px 3px 0 rgb(0 0 0 / 0.30)",
	bevel: BEVEL_OUT
};
const DIALOG_SHADOW = {
	none: NO_SHADOW,
	soft: "0 8px 16px -4px rgb(0 0 0 / 0.08), 0 4px 6px -2px rgb(0 0 0 / 0.05)",
	raised: "0 22px 70px -8px rgb(0 0 0 / 0.40), 0 0 0 0.5px rgb(0 0 0 / 0.12)",
	bevel: BEVEL_FRAME
};
/** Where a dialog sits: its top edge and how far it is shifted up by its own height. */
const DIALOG_PLACEMENT = {
	center: {
		top: "50%",
		shift: "-50%",
		roundTop: true
	},
	sheet: {
		top: "0px",
		shift: "0%",
		roundTop: false
	}
};
const DIALOG_FOOTER = {
	band: {
		bg: "color-mix(in oklab, var(--muted) 50%, transparent)",
		rule: "1px"
	},
	plain: {
		bg: "transparent",
		rule: "0px"
	}
};
/**
* How opaque a translucent panel (menu, popover, sheet) is, per scheme: the least see-through value that keeps body
* and muted text at 4.5:1 with the page's darkest or lightest colour right behind it (before the blur, which only
* evens it out). A dark panel needs more: a light page area behind it lifts the panel toward its own text colour.
*/
const TRANSLUCENT_PANEL_OPACITY = {
	light: .85,
	dark: .94
};
/** A floating panel's fill: opaque, or see-through so the page blurred behind it shows. */
const panelBg = (surface, scheme) => surface === "solid" ? "var(--popover)" : `color-mix(in oklab, var(--popover) ${Math.round(TRANSLUCENT_PANEL_OPACITY[scheme] * 100)}%, transparent)`;
const panelBackdrop = (surface, blur) => surface === "translucent" ? `blur(${px(blur)}) saturate(1.8)` : "none";
const TOOLTIP_SHADOW = {
	none: NO_SHADOW,
	soft: "0 1px 3px 0 rgb(0 0 0 / 0.12)",
	raised: "0 4px 12px -2px rgb(0 0 0 / 0.22), 0 0 0 0.5px rgb(0 0 0 / 0.08)",
	bevel: "0 0 0 1px var(--foreground)"
};
/** A tooltip's fill, label and edge per style; both pairs are token pairs a generated theme contrast-checks. */
const TOOLTIP_COLORS = {
	inverse: {
		bg: "var(--foreground)",
		fg: "var(--background)",
		edge: "transparent"
	},
	surface: {
		bg: "var(--popover)",
		fg: "var(--popover-foreground)",
		edge: "color-mix(in oklab, var(--foreground) 10%, transparent)"
	}
};
/** A side sheet's shadow per elevation (Kitora's `soft` is the 24px drop with a 1px hairline it always had). */
const SHEET_SHADOW = {
	none: NO_SHADOW,
	soft: "0 24px 48px -12px rgb(0 0 0 / 0.25), 0 0 0 1px rgb(0 0 0 / 0.05)",
	raised: "0 22px 70px -8px rgb(0 0 0 / 0.40), 0 0 0 0.5px rgb(0 0 0 / 0.12)",
	bevel: BEVEL_FRAME
};
/** The colours of a highlighted row's parts per highlight (see `menu-hl-*` in slotDeclarations). */
const MENU_ROW_PARTS = {
	accent: [
		["muted", "var(--muted-foreground)"],
		["mark", "var(--primary)"],
		["danger", "var(--destructive)"],
		["plain-fg", "currentcolor"],
		["ink", "initial"],
		["tint", "initial"],
		["open-soft", "color-mix(in oklab, var(--accent) 70%, transparent)"]
	],
	primary: [
		["muted", "var(--primary-foreground)"],
		["mark", "var(--primary-foreground)"],
		["danger", "var(--primary-foreground)"],
		["plain-fg", "var(--primary-foreground)"],
		["ink", "var(--primary-foreground)"],
		["tint", "color-mix(in oklab, var(--primary-foreground) 12%, transparent)"],
		["open-soft", "var(--primary)"]
	]
};
/** A tinted fill: the token at that strength over what is behind (Tailwind's `bg-x/12`). */
const tint = (token, percent) => `color-mix(in oklab, var(--${token}) ${percent}%, transparent)`;
/**
* A selected list row's colours per selection style: the row's fill, its text, its fill under the pointer, its secondary text (`--row-muted`)
* and its check marks (`--row-mark`), plus `soft`, the fill a row with coloured parts of its own takes (a task row). `kit` leaves every one
* unset, so each list keeps its own look.
*/
const LIST_SELECTED = {
	kit: {
		bg: "initial",
		fg: "initial",
		hover: "initial",
		muted: "initial",
		mark: "initial",
		soft: "initial"
	},
	tint: {
		bg: tint("primary", 12),
		fg: "var(--foreground)",
		hover: tint("primary", 18),
		muted: "var(--muted-foreground)",
		mark: "var(--primary)",
		soft: tint("primary", 12)
	},
	neutral: {
		bg: tint("foreground", 8),
		fg: "var(--foreground)",
		hover: tint("foreground", 12),
		muted: "var(--muted-foreground)",
		mark: "var(--primary)",
		soft: tint("foreground", 8)
	},
	solid: {
		bg: "var(--primary)",
		fg: "var(--primary-foreground)",
		hover: "var(--primary)",
		muted: "var(--primary-foreground)",
		mark: "var(--primary-foreground)",
		soft: tint("primary", 16)
	},
	inverse: {
		bg: "var(--foreground)",
		fg: "var(--background)",
		hover: "var(--foreground)",
		muted: "var(--background)",
		mark: "var(--background)",
		soft: tint("foreground", 12)
	}
};
/** A list row under the pointer; `kit` leaves it unset (each list's own). */
const LIST_HOVER = {
	kit: "initial",
	muted: "var(--muted)",
	accent: "var(--accent)",
	none: "transparent"
};
/** A chip's corner per shape; `kit` leaves it unset (each kit's own). */
const CHIP_RADIUS = {
	kit: "initial",
	pill: "calc(infinity * 1px)",
	square: "0px"
};
/** A message bubble's corner per shape; `kit` leaves it unset (the page's `2xl` radius, so it follows the base slot). */
const BUBBLE_RADIUS = {
	kit: "initial",
	round: "1.125rem",
	square: "0px"
};
/** The same corner as a value (what an unset `kit` stands for), for a tail drawn relative to it. */
const BUBBLE_RADIUS_VALUE = {
	kit: "calc(var(--radius) * 2.5)",
	round: "1.125rem",
	square: "0px"
};
/** The tail corner: `kit` leaves it unset (the page's `md` radius), `none` is the bubble's own corner, `soft` half of it; a square bubble has a square tail. */
function bubbleTail(shape, tail) {
	if (shape === "square") return "0px";
	if (tail === "kit") return "initial";
	return tail === "none" ? BUBBLE_RADIUS_VALUE[shape] : `calc(${BUBBLE_RADIUS_VALUE[shape]} / 2)`;
}
/** One's own bubble: its fill and its text; `kit` leaves both unset (the bubble's own fill and the inherited text colour). */
const BUBBLE_OWN = {
	kit: {
		bg: "initial",
		fg: "initial"
	},
	primary: {
		bg: "var(--primary)",
		fg: "var(--primary-foreground)"
	},
	tinted: {
		bg: tint("primary", 12),
		fg: "var(--foreground)"
	},
	muted: {
		bg: "var(--muted)",
		fg: "var(--foreground)"
	}
};
/** A key cap's edge per style; `kit` leaves it unset (the cap's hairline bottom edge in its tone's colour). */
const KEY_SHADOW = {
	kit: "initial",
	flat: NO_SHADOW,
	raised: "inset 0 -1px 0 var(--tw-shadow-color, currentcolor), 0 1px 1.5px 0 rgb(0 0 0 / 0.12)",
	bevel: BEVEL_OUT
};
/** A card's lift: none (Kitora), a hairline drop, or a soft raised box. */
const CARD_SHADOW = {
	none: NO_SHADOW,
	soft: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
	raised: "0 0 0 0.5px rgb(0 0 0 / 0.05), 0 2px 6px -1px rgb(0 0 0 / 0.12)",
	bevel: BEVEL_FRAME
};
/** The opt-in `elevated` card's lift (Kitora's `soft` is the class card.tsx's `elevated` variant had). */
const CARD_ELEVATED_SHADOW = {
	none: NO_SHADOW,
	soft: "0 1px 2px 0 rgb(0 0 0 / 0.05), 0 4px 12px -2px rgb(0 0 0 / 0.08)",
	raised: "0 0 0 0.5px rgb(0 0 0 / 0.06), 0 6px 16px -4px rgb(0 0 0 / 0.18)",
	bevel: BEVEL_FRAME
};
/** A drawer's lift (Kitora's `soft` is the site's `shadow-xl`, the class it had). */
const DRAWER_SHADOW = {
	none: NO_SHADOW,
	soft: "0 24px 48px -12px rgb(0 0 0 / 0.18)",
	raised: "0 22px 70px -8px rgb(0 0 0 / 0.40), 0 0 0 0.5px rgb(0 0 0 / 0.12)",
	bevel: BEVEL_FRAME
};
/** A bar's ends: Tailwind's `rounded-full` (what Kitora's track had), or square. */
const BAR_RADIUS = {
	round: "calc(infinity * 1px)",
	square: "0px"
};
/** A menu bar title's highlight: fill and text. `currentcolor` keeps the title's own colour (Kitora's muted fill changes only the fill). */
const BAR_HIGHLIGHT = {
	muted: {
		bg: "var(--muted)",
		fg: "currentcolor"
	},
	accent: {
		bg: "var(--accent)",
		fg: "var(--accent-foreground)"
	},
	primary: {
		bg: "var(--primary)",
		fg: "var(--primary-foreground)"
	}
};
/** A pressed toolbar button: fill, text and an inner shade (in Tailwind's inset-shadow layer, see above). */
const TOOLBAR_PRESSED = {
	tint: {
		bg: "color-mix(in oklab, var(--primary) 12%, transparent)",
		fg: "var(--primary)",
		shade: NO_SHADOW
	},
	muted: {
		bg: "var(--muted)",
		fg: "var(--foreground)",
		shade: NO_SHADOW
	},
	sunken: {
		bg: "var(--muted)",
		fg: "var(--foreground)",
		shade: "1px 1px 0 0 rgb(0 0 0 / 0.55), inset -1px -1px 0 0 rgb(255 255 255 / 0.7)"
	}
};
/** A scroll thumb's lift: none (Kitora), a hairline drop, a raised edge, or the classic outset bevel. */
const SCROLL_THUMB_SHADOW = {
	none: NO_SHADOW,
	soft: "0 1px 1px 0 rgb(0 0 0 / 0.12)",
	raised: CONTROL_SHADOW.raised,
	bevel: BEVEL_OUT
};
/** An avatar's corner per shape: Tailwind's `rounded-full` (Kitora), a quarter of the side, or square. */
const AVATAR_RADIUS = {
	circle: "calc(infinity * 1px)",
	squircle: "25%",
	square: "0px"
};
/** A group with no spacing: joined items (ends rounded, the middle square, no track) or a segmented track (a 2px inset, every segment rounded). */
const SEGMENTS = {
	joined: {
		inset: "0px",
		track: false,
		seam: "0px"
	},
	track: {
		inset: "2px",
		track: true,
		seam: "1px"
	}
};
/**
* Motion per style, written into Tailwind's animation variables by the popups. `initial` leaves a variable unset, so the
* popup keeps its own (Kitora's `duration-100` and the default easing): `subtle` changes nothing. Scale is the zoom a popup
* enters from and leaves to (Kitora's `zoom-in-95`).
*/
const MOTION = {
	subtle: {
		duration: "initial",
		ease: "initial",
		scale: "0.95",
		time: "1"
	},
	none: {
		duration: "0ms",
		ease: "initial",
		scale: "1",
		time: "0"
	},
	spring: {
		duration: "240ms",
		ease: "cubic-bezier(0.34, 1.4, 0.64, 1)",
		scale: "0.9",
		time: "1.25"
	}
};
/** A selected calendar day's corner per shape (`rounded` takes the slot's `cellCorner`, written by the caller). */
const CALENDAR_DAY_RADIUS = {
	circle: "calc(infinity * 1px)",
	square: "0px"
};
/**
* How today reads per style: its text colour and weight, a ring drawn inside the day (in the selected colour, so `ring` names the paint), and
* whether the dot under the number shows. `currentcolor` keeps the day's own colour; `accent` is Kitora's semibold primary number.
*/
const CALENDAR_TODAY = {
	accent: {
		fg: "var(--primary)",
		weight: "600",
		ring: false,
		dot: false
	},
	bold: {
		fg: "currentcolor",
		weight: "700",
		ring: false,
		dot: false
	},
	ring: {
		fg: "currentcolor",
		weight: "500",
		ring: true,
		dot: false
	},
	dot: {
		fg: "currentcolor",
		weight: "500",
		ring: false,
		dot: true
	}
};
/** The range tint (Kitora's `bg-primary/10`, `/20` in dark), as a share of the selected fill per scheme. */
const CALENDAR_TINT = {
	light: 10,
	dark: 20
};
/** Where the range tint goes per band style: across the row (a band or a pill), or on each day's own shape (none); the band's end corner (`null`: the slot's `cellCorner`). */
const CALENDAR_BAND = {
	band: {
		row: true,
		radius: null
	},
	pill: {
		row: true,
		radius: "calc(infinity * 1px)"
	},
	none: {
		row: false,
		radius: "0px"
	}
};
/** The weekday header's CSS case. `title` leaves the locale's own letters (Intl writes "Mo", "Tu" in English). */
const CALENDAR_WEEKDAY_CASE = {
	upper: "uppercase",
	title: "none"
};
/** The caption's place in its row: in the middle (between the arrows), or first with an auto end margin that pushes both arrows to the end. */
const CALENDAR_HEADER = {
	centered: {
		order: "0",
		push: "0px"
	},
	start: {
		order: "-1",
		push: "auto"
	}
};
/** A fill token's text colour: its own `-foreground` pair, or the page colour on the foreground (inverse video), else the foreground. */
const COLOR_TOKEN_SET = /* @__PURE__ */ new Set(COLOR_TOKENS);
const textOn = (token) => COLOR_TOKEN_SET.has(`${token}-foreground`) ? `var(--${token}-foreground)` : token === "foreground" ? "var(--background)" : "var(--foreground)";
const FONT_STACKS = {
	system: SYSTEM_FONT,
	windows: WINDOWS_FONT,
	mono: MONO_FONT
};
/**
* The variables a keyboard-focus ring needs, named `<prefix>-ring-w`, `<prefix>-ring` and
* `<prefix>-focus-border` (plus `<prefix>-ring-offset` for a control that asks for a gap).
* - Solid: Kitora's 3px ring (`solidRing` names its colour: a select's has always been half strength).
* - Soft, for a field (input, text area): a wider halo at partial strength. The field's border turns
*   primary (6:1 or better on the page), and that border is what clears 3:1 where the halo alone may not.
* - Underline, for a field (Windows 11): no ring, a 2px primary stroke along the bottom (`<prefix>-focus-line`).
* - Soft, for a toggle (`gap`: checkbox, radio, switch): a checked or on control's border is already
*   primary, so nothing changes at its edge on focus; the ring must carry 3:1 itself. It is the full `--ring`
*   token (3.7:1 or better on the page) with a 2px gap in the page colour between it and the control, so
*   it never merges into the primary fill. 2px of gap plus 2px of ring keeps the halo's 4px reach.
*/
function focusRingVars(prefix, ring, gap = false, solidRing = "var(--ring)") {
	const soft = ring === "soft";
	const v = (name, value) => [`${SLOT_VAR_PREFIX}${prefix}-${name}`, value];
	if (gap) return [
		v("ring-w", soft ? "2px" : "3px"),
		v("ring", "var(--ring)"),
		v("focus-border", soft ? "var(--primary)" : "var(--ring)"),
		v("ring-offset", soft ? "2px" : "0px")
	];
	if (ring === "underline") return [
		v("ring-w", "0px"),
		v("ring", "transparent"),
		v("focus-border", "var(--input)"),
		v("focus-line", "0 -2px 0 0 var(--primary)")
	];
	return [
		v("focus-line", NO_SHADOW),
		v("ring-w", soft ? "4px" : "3px"),
		v("ring", soft ? "color-mix(in oklab, var(--ring) 55%, transparent)" : solidRing),
		v("focus-border", soft ? "var(--primary)" : "var(--ring)")
	];
}
/** The slot variables of a language for one scheme (every one, always, so a nested scope resets its parent's). */
function slotDeclarations(language, scheme) {
	const complete = tryCompleteLanguage(language);
	if (!complete.ok) return [];
	const { button, input, tabs, menu, dialog, checkbox, radio, switch: toggle, textarea, select, popover, tooltip, sheet, card, badge, slider, toggle: pressable, progress, otp, drawer, menubar, navigationMenu, toolbar, scrollbar, command, accordion, alert, avatar, skeleton, table, calendar, motion, list, chip, code, bubble, base } = complete.language.slots;
	const corner = cornerIn(base);
	const v = (name, value) => [`${SLOT_VAR_PREFIX}${name}`, value];
	const underline = tabs.style === "underline";
	const shadows = BUTTON_SHADOWS[button.elevation];
	const checkStart = menu.checkmark === "start";
	const placement = DIALOG_PLACEMENT[dialog.presentation];
	const footer = DIALOG_FOOTER[dialog.footer];
	const listSelected = LIST_SELECTED[list.selection];
	const codeColors = code.palette === "kit" ? null : CODE_PALETTE_COLORS[code.palette][scheme];
	return [
		...CODE_COLOR_KINDS.map((kind) => v(`code-${kind}`, codeColors ? codeColors[kind] : "initial")),
		v("code-comment-style", code.comments),
		v("bubble-radius", BUBBLE_RADIUS[bubble.shape]),
		v("bubble-tail-radius", bubbleTail(bubble.shape, bubble.tail)),
		v("bubble-own-bg", BUBBLE_OWN[bubble.own].bg),
		v("bubble-own-fg", BUBBLE_OWN[bubble.own].fg),
		v("chip-radius", CHIP_RADIUS[chip.shape]),
		v("chip-key-radius", chip.shape === "square" ? "0px" : "initial"),
		v("chip-key-shadow", KEY_SHADOW[chip.key]),
		v("chip-ink", chip.toneText === "ink" ? "var(--foreground)" : "initial"),
		v("list-radius", corner(list.corner)),
		v("list-hover", LIST_HOVER[list.hover]),
		v("list-sel-bg", listSelected.bg),
		v("list-sel-fg", listSelected.fg),
		v("list-sel-hover", listSelected.hover),
		v("list-sel-muted", listSelected.muted),
		v("list-sel-mark", listSelected.mark),
		v("list-sel-soft", listSelected.soft),
		...CONTROL_SIZES.map((s) => v(`button-h-${s}`, spaced(button.heights[s]))),
		...CONTROL_SIZES.map((s) => v(`button-text-${s}`, rem(button.fontSizes[s]))),
		v("button-weight", String(button.fontWeight)),
		v("button-radius", corner(button.corner)),
		v("button-sheen", BUTTON_SHEEN[button.fill]),
		v("button-shadow-solid", shadows.solid),
		v("button-shadow-quiet", shadows.quiet),
		v("button-shadow-outline", shadows.outline),
		v("button-shadow-danger", shadows.danger),
		v("button-press-y", button.pressStyle === "nudge" || button.elevation === "bevel" ? "1px" : "0px"),
		v("button-press-shade", button.pressStyle === "inset" ? button.elevation === "bevel" ? BEVEL_SUNK : "inset 0 1px 2px 0 rgb(0 0 0 / 0.22)" : NO_SHADOW),
		v("input-h", spaced(input.height)),
		v("input-h-sm", spaced(input.smallHeight)),
		v("input-h-lg", spaced(input.largeHeight)),
		v("input-radius", corner(input.corner)),
		v("input-bg", paint(input.surface[scheme])),
		v("input-readonly-bg", paint(input.readOnly[scheme])),
		v("input-shadow", FIELD_BEVEL[input.bevel]),
		...focusRingVars("input", input.focusRing),
		v("tabs-h", spaced(tabs.height)),
		v("tabs-track-radius", underline ? "0px" : corner(tabs.trackCorner)),
		v("tabs-tab-radius", corner(tabs.tabCorner)),
		v("tabs-track", underline ? "transparent" : paint(tabs.track[scheme])),
		v("tabs-selected", underline ? "transparent" : paint(tabs.selected[scheme])),
		v("tabs-selected-edge", underline ? "transparent" : paint(tabs.selectedEdge[scheme])),
		v("tabs-selected-shadow", underline ? NO_SHADOW : TABS_SELECTED_SHADOW[tabs.selectedElevation]),
		v("tabs-indicator", underline ? "1" : "0"),
		v("menu-radius", corner(menu.corner)),
		v("menu-item-radius", corner(menu.itemCorner)),
		v("menu-bg", panelBg(menu.surface, scheme)),
		v("menu-filter", panelBackdrop(menu.surface, menu.blur)),
		v("menu-hl-bg", `var(--${menu.highlight})`),
		v("menu-hl-fg", `var(--${menu.highlight}-foreground)`),
		...MENU_ROW_PARTS[menu.highlight].map(([name, value]) => v(`menu-hl-${name}`, value)),
		v("menu-shadow", MENU_SHADOW[menu.elevation]),
		v("menu-check-left", checkStart ? "calc(var(--spacing) * 2)" : "auto"),
		v("menu-check-right", checkStart ? "auto" : "calc(var(--spacing) * 2)"),
		v("menu-check-pl", checkStart ? "calc(var(--spacing) * 7)" : "calc(var(--spacing) * 1.5)"),
		v("menu-check-pr", checkStart ? "calc(var(--spacing) * 1.5)" : "calc(var(--spacing) * 8)"),
		v("dialog-radius", corner(dialog.corner)),
		v("dialog-radius-top", placement.roundTop ? corner(dialog.corner) : "0px"),
		v("dialog-top", placement.top),
		v("dialog-shift", placement.shift),
		v("dialog-backdrop", `color-mix(in oklab, #000 ${Math.round(dialog.backdrop * 100)}%, transparent)`),
		v("dialog-shadow", DIALOG_SHADOW[dialog.elevation]),
		v("dialog-footer-bg", footer.bg),
		v("dialog-footer-rule", footer.rule),
		v("checkbox-size", spaced(checkbox.size)),
		v("checkbox-size-sm", spaced(checkbox.smallSize)),
		v("checkbox-size-lg", spaced(checkbox.largeSize)),
		v("checkbox-radius", corner(checkbox.corner)),
		v("checkbox-bg", paint(checkbox.surface[scheme])),
		v("checkbox-border", paint(checkbox.edge[scheme])),
		v("checkbox-sheen", BUTTON_SHEEN[checkbox.fill]),
		v("checkbox-shadow", CONTROL_SHADOW[checkbox.elevation]),
		v("checkbox-mark", spaced(checkbox.markSize)),
		v("checkbox-mark-sm", spaced(checkbox.smallMarkSize)),
		v("checkbox-mark-lg", spaced(checkbox.largeMarkSize)),
		...focusRingVars("checkbox", checkbox.focusRing, true),
		v("radio-size", spaced(radio.size)),
		v("radio-bg", paint(radio.surface[scheme])),
		v("radio-border", paint(radio.edge[scheme])),
		v("radio-sheen", BUTTON_SHEEN[radio.fill]),
		v("radio-shadow", CONTROL_SHADOW[radio.elevation]),
		v("radio-dot", spaced(radio.dotSize)),
		...focusRingVars("radio", radio.focusRing, true),
		...SWITCH_SIZES.flatMap((s) => [
			v(`switch-w-${s}`, px(toggle.widths[s])),
			v(`switch-h-${s}`, px(toggle.heights[s])),
			v(`switch-thumb-${s}`, spaced(toggle.thumbs[s])),
			v(`switch-travel-${s}`, `calc(${px(Math.max(0, toggle.widths[s] - 2))} - 100%)`)
		]),
		v("switch-track", paint(toggle.track[scheme])),
		v("switch-border", paint(toggle.edge[scheme])),
		v("switch-track-on", paint(toggle.trackOn)),
		v("switch-thumb-bg", paint(toggle.thumb[scheme])),
		v("switch-thumb-bg-on", paint(toggle.thumbOn[scheme])),
		v("switch-thumb-shadow", THUMB_SHADOW[toggle.thumbElevation]),
		...focusRingVars("switch", toggle.focusRing, true),
		v("textarea-min-h", spaced(textarea.minHeight)),
		v("textarea-radius", corner(textarea.corner)),
		v("textarea-bg", paint(textarea.surface[scheme])),
		v("textarea-shadow", FIELD_BEVEL[textarea.bevel]),
		...focusRingVars("textarea", textarea.focusRing),
		...SELECT_SIZES.map((s) => v(`select-h-${s}`, spaced(select.heights[s]))),
		v("select-radius", corner(select.corner)),
		v("select-radius-sm", corner(select.smallCorner)),
		v("select-bg", paint(select.surface[scheme])),
		v("select-native-bg", select.surface[scheme] === "none" ? "var(--background)" : paint(select.surface[scheme])),
		v("select-hover", paint(select.darkHover)),
		v("select-shadow", CONTROL_SHADOW[select.elevation]),
		...focusRingVars("select", select.focusRing, false, "color-mix(in oklab, var(--ring) 50%, transparent)"),
		v("popover-radius", corner(popover.corner)),
		v("popover-bg", panelBg(popover.surface, scheme)),
		v("popover-filter", panelBackdrop(popover.surface, popover.blur)),
		v("popover-shadow", MENU_SHADOW[popover.elevation]),
		v("tooltip-radius", corner(tooltip.corner)),
		v("tooltip-bg", TOOLTIP_COLORS[tooltip.style].bg),
		v("tooltip-fg", TOOLTIP_COLORS[tooltip.style].fg),
		v("tooltip-edge", TOOLTIP_COLORS[tooltip.style].edge),
		v("tooltip-text", rem(tooltip.fontSize)),
		v("tooltip-arrow", tooltip.arrow ? "block" : "none"),
		v("tooltip-shadow", TOOLTIP_SHADOW[tooltip.elevation]),
		v("sheet-bg", panelBg(sheet.surface, scheme)),
		v("sheet-filter", panelBackdrop(sheet.surface, sheet.blur)),
		v("sheet-shadow", SHEET_SHADOW[sheet.elevation]),
		v("sheet-backdrop", `color-mix(in oklab, #000 ${Math.round(sheet.backdrop * 100)}%, transparent)`),
		v("card-radius", corner(card.corner)),
		v("card-bg", paint(card.surface[scheme])),
		v("card-edge", paint(card.edge[scheme])),
		v("card-shadow", CARD_SHADOW[card.elevation]),
		v("card-footer-bg", DIALOG_FOOTER[card.footer].bg),
		v("card-footer-rule", DIALOG_FOOTER[card.footer].rule),
		v("card-elevated-shadow", CARD_ELEVATED_SHADOW[card.elevated]),
		v("card-edge-hover", paint(card.hoverEdge[scheme])),
		v("card-bg-hover", paint(card.hoverSurface[scheme])),
		v("card-kit-radius", card.kits === "slot" ? corner(card.corner) : "initial"),
		v("card-kit-bg", card.kits === "slot" ? paint(card.surface[scheme]) : "initial"),
		v("card-kit-edge", card.kits === "slot" ? paint(card.edge[scheme]) : "initial"),
		v("badge-h", spaced(badge.height)),
		v("badge-radius", corner(badge.corner)),
		v("badge-text", rem(badge.fontSize)),
		v("badge-weight", String(badge.fontWeight)),
		v("slider-track", spaced(slider.trackSize)),
		v("slider-track-bg", paint(slider.track[scheme])),
		v("slider-range", paint(slider.range)),
		v("slider-thumb", spaced(slider.thumbSize)),
		v("slider-thumb-bg", slider.thumb[scheme] === "none" ? "white" : paint(slider.thumb[scheme])),
		v("slider-thumb-border", paint(slider.thumbEdge[scheme])),
		v("slider-thumb-shadow", THUMB_SHADOW[slider.thumbElevation]),
		...focusRingVars("slider", slider.focusRing, true),
		...TOGGLE_SIZES.map((s) => v(`toggle-h-${s}`, spaced(pressable.heights[s]))),
		v("toggle-radius", corner(pressable.corner)),
		v("toggle-radius-sm", corner(pressable.smallCorner)),
		v("toggle-pressed", paint(pressable.pressed[scheme])),
		v("toggle-pressed-shadow", withInsetEdge(pressable.pressedEdge[scheme], TOGGLE_PRESSED_SHADOW[pressable.pressedElevation])),
		v("toggle-track", SEGMENTS[pressable.segments].track ? paint(pressable.track[scheme]) : "transparent"),
		v("toggle-track-inset", SEGMENTS[pressable.segments].inset),
		v("toggle-segment-radius", SEGMENTS[pressable.segments].track ? corner(pressable.segmentCorner) : "0px"),
		v("toggle-end-radius", SEGMENTS[pressable.segments].track ? corner(pressable.segmentCorner) : corner(pressable.corner)),
		v("toggle-seam", SEGMENTS[pressable.segments].seam),
		v("progress-h", spaced(progress.trackSize)),
		v("progress-radius", BAR_RADIUS[progress.ends]),
		v("progress-track", paint(progress.track[scheme])),
		v("progress-indicator", paint(progress.indicator)),
		v("progress-sheen", BUTTON_SHEEN[progress.fill]),
		v("progress-shadow", FIELD_BEVEL[progress.bevel]),
		v("otp-size", spaced(otp.size)),
		v("otp-radius", corner(otp.corner)),
		v("otp-bg", paint(otp.surface[scheme])),
		v("otp-shadow", FIELD_BEVEL[otp.bevel]),
		...focusRingVars("otp", otp.focusRing, false, "color-mix(in oklab, var(--ring) 40%, transparent)"),
		v("otp-filled-focus-border", otp.focusRing === "soft" ? "var(--primary)" : "color-mix(in oklab, var(--foreground) 25%, transparent)"),
		v("drawer-radius", corner(drawer.corner)),
		v("drawer-bg", panelBg(drawer.surface, scheme)),
		v("drawer-filter", panelBackdrop(drawer.surface, drawer.blur)),
		v("drawer-shadow", DRAWER_SHADOW[drawer.elevation]),
		v("drawer-backdrop", `color-mix(in oklab, #000 ${Math.round(drawer.backdrop * 100)}%, transparent)`),
		v("drawer-handle", drawer.handle === "none" ? "none" : "block"),
		v("drawer-handle-bg", paint(drawer.handle)),
		v("menubar-radius", corner(menubar.corner)),
		v("menubar-item-radius", corner(menubar.itemCorner)),
		v("menubar-bg", paint(menubar.surface[scheme])),
		v("menubar-edge", paint(menubar.edge[scheme])),
		v("menubar-hl-bg", BAR_HIGHLIGHT[menubar.highlight].bg),
		v("menubar-hl-fg", BAR_HIGHLIGHT[menubar.highlight].fg),
		v("menubar-weight", String(menubar.fontWeight)),
		v("navmenu-radius", corner(navigationMenu.corner)),
		v("navmenu-hover", paint(navigationMenu.hover[scheme])),
		v("navmenu-popup-radius", corner(navigationMenu.popupCorner)),
		v("navmenu-backdrop", `rgb(0 0 0 / ${navigationMenu.backdrop})`),
		v("toolbar-radius", corner(toolbar.corner)),
		v("toolbar-bg", paint(toolbar.surface[scheme])),
		v("toolbar-edge", paint(toolbar.edge[scheme])),
		v("toolbar-pressed-bg", TOOLBAR_PRESSED[toolbar.pressed].bg),
		v("toolbar-pressed-fg", TOOLBAR_PRESSED[toolbar.pressed].fg),
		v("toolbar-pressed-shade", TOOLBAR_PRESSED[toolbar.pressed].shade),
		v("scrollbar-size", spaced(scrollbar.size)),
		v("scrollbar-radius", BAR_RADIUS[scrollbar.ends]),
		v("scrollbar-thumb", paint(scrollbar.thumb[scheme])),
		v("scrollbar-track", paint(scrollbar.track[scheme])),
		v("scrollbar-thumb-shadow", SCROLL_THUMB_SHADOW[scrollbar.thumbElevation]),
		v("scrollbar-reserve", scrollbar.track[scheme] === "none" ? "0px" : spaced(scrollbar.size)),
		v("command-radius", corner(command.corner)),
		v("command-item-radius", corner(command.itemCorner)),
		v("command-bg", panelBg(command.surface, scheme)),
		v("command-filter", panelBackdrop(command.surface, command.blur)),
		v("accordion-divider", paint(accordion.divider[scheme])),
		v("accordion-weight", String(accordion.fontWeight)),
		v("accordion-hover-line", accordion.hoverUnderline ? "underline" : "none"),
		v("accordion-radius", corner(accordion.corner)),
		v("alert-radius", corner(alert.corner)),
		v("alert-bg", paint(alert.surface[scheme])),
		v("alert-edge", paint(alert.edge[scheme])),
		v("alert-shadow", CARD_SHADOW[alert.elevation]),
		v("avatar-radius", AVATAR_RADIUS[avatar.shape]),
		v("avatar-square-radius", corner(avatar.squareCorner)),
		v("avatar-fallback", paint(avatar.fallback[scheme])),
		v("skeleton-radius", corner(skeleton.corner)),
		v("skeleton-bg", paint(skeleton.fill[scheme])),
		v("skeleton-wave", paint(skeleton.wave[scheme])),
		v("table-head-h", spaced(table.headHeight)),
		v("table-head-weight", String(table.headWeight)),
		v("table-divider", paint(table.divider[scheme])),
		v("table-hover", paint(table.hover[scheme])),
		v("table-selected", paint(table.selected[scheme])),
		v("table-stripe", paint(table.stripe[scheme])),
		v("table-kit-head-h", table.kits === "slot" ? spaced(table.headHeight) : "initial"),
		v("table-kit-head-weight", table.kits === "slot" ? String(table.headWeight) : "initial"),
		v("table-kit-divider", table.kits === "slot" ? paint(table.divider[scheme]) : "initial"),
		v("table-kit-hover", table.kits === "slot" ? paint(table.hover[scheme]) : "initial"),
		v("table-kit-selected", table.kits === "slot" ? paint(table.selected[scheme]) : "initial"),
		v("table-kit-selected-pinned", table.kits === "slot" ? paintOverCard(table.selected[scheme]) : "initial"),
		v("table-kit-stripe", table.kits === "slot" ? paint(table.stripe[scheme]) : "initial"),
		v("calendar-cell", spaced(calendar.cell)),
		v("calendar-day", spaced(calendar.cell - CALENDAR_DAY_INSET)),
		v("calendar-day-radius", calendar.selectedShape === "rounded" ? corner(calendar.cellCorner) : CALENDAR_DAY_RADIUS[calendar.selectedShape]),
		v("calendar-cell-radius", corner(calendar.cellCorner)),
		v("calendar-selected", paint(calendar.selected)),
		v("calendar-selected-fg", calendar.selected === "none" ? "var(--foreground)" : textOn(calendar.selected.token)),
		v("calendar-mark", calendar.selected === "none" ? "var(--foreground)" : paint(calendar.selected)),
		v("calendar-tint", `color-mix(in oklab, ${paint(calendar.selected)} ${CALENDAR_TINT[scheme]}%, transparent)`),
		v("calendar-band", CALENDAR_BAND[calendar.rangeBand].row ? `color-mix(in oklab, ${paint(calendar.selected)} ${CALENDAR_TINT[scheme]}%, transparent)` : "transparent"),
		v("calendar-band-radius", CALENDAR_BAND[calendar.rangeBand].radius ?? corner(calendar.cellCorner)),
		v("calendar-range-day", CALENDAR_BAND[calendar.rangeBand].row ? "transparent" : `color-mix(in oklab, ${paint(calendar.selected)} ${CALENDAR_TINT[scheme]}%, transparent)`),
		v("calendar-today-fg", CALENDAR_TODAY[calendar.today].fg),
		v("calendar-today-weight", CALENDAR_TODAY[calendar.today].weight),
		v("calendar-today-ring", CALENDAR_TODAY[calendar.today].ring ? `inset 0 0 0 1px ${paint(calendar.selected)}` : NO_SHADOW),
		v("calendar-today-dot", CALENDAR_TODAY[calendar.today].dot ? "block" : "none"),
		v("calendar-weekday-case", CALENDAR_WEEKDAY_CASE[calendar.weekdayCase]),
		v("calendar-caption-order", CALENDAR_HEADER[calendar.header].order),
		v("calendar-caption-push", CALENDAR_HEADER[calendar.header].push),
		v("calendar-time-h", spaced(calendar.timeItemHeight)),
		v("motion-duration", MOTION[motion.style].duration),
		v("motion-ease", MOTION[motion.style].ease),
		v("motion-scale", MOTION[motion.style].scale),
		v("motion-time", MOTION[motion.style].time),
		v("dialog-enter-y", placement.roundTop || motion.style === "none" ? "0" : "-100%"),
		v("dialog-enter-scale", placement.roundTop ? MOTION[motion.style].scale : "1"),
		v("dialog-ease", placement.roundTop || motion.style !== "spring" ? MOTION[motion.style].ease : "cubic-bezier(0.2, 0.8, 0.2, 1)"),
		v("toggle-group-radius", SEGMENTS[pressable.segments].track ? `calc(${corner(pressable.segmentCorner)} + ${SEGMENTS.track.inset})` : corner(pressable.corner)),
		v("toggle-group-radius-sm", SEGMENTS[pressable.segments].track ? `calc(${corner(pressable.segmentCorner)} + ${SEGMENTS.track.inset})` : corner(pressable.smallCorner)),
		...focusRingVars("toggle", pressable.focusRing, true)
	];
}
/** The Tailwind shadow steps a host routes through `--dk-base-shadow-<step>` (src/styles.css: `--shadow-sm: var(--dk-base-shadow-sm, <its own>)`). */
const BASE_SHADOW_STEPS = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl",
	"2xl"
];
/** Each shadow scale but the page's own (`host`), step by step. Values are shadow lists, as Tailwind's `--shadow-*` theme variables hold. */
const SHADOW_SCALE_CSS = {
	crisp: {
		xs: "0 0 0 0.5px rgb(0 0 0 / 0.06), 0 1px 1px 0 rgb(0 0 0 / 0.05)",
		sm: "0 0 0 0.5px rgb(0 0 0 / 0.08), 0 1px 2px 0 rgb(0 0 0 / 0.10)",
		md: "0 0 0 0.5px rgb(0 0 0 / 0.08), 0 2px 6px 0 rgb(0 0 0 / 0.12)",
		lg: "0 0 0 0.5px rgb(0 0 0 / 0.10), 0 8px 24px -4px rgb(0 0 0 / 0.18)",
		xl: "0 0 0 0.5px rgb(0 0 0 / 0.12), 0 18px 48px -8px rgb(0 0 0 / 0.28)",
		"2xl": "0 0 0 0.5px rgb(0 0 0 / 0.14), 0 28px 64px -12px rgb(0 0 0 / 0.35)"
	},
	tonal: {
		xs: "0 1px 2px 0 rgb(0 0 0 / 0.3)",
		sm: "0 1px 2px 0 rgb(0 0 0 / 0.3), 0 1px 3px 1px rgb(0 0 0 / 0.15)",
		md: "0 1px 2px 0 rgb(0 0 0 / 0.3), 0 2px 6px 2px rgb(0 0 0 / 0.15)",
		lg: "0 1px 3px 0 rgb(0 0 0 / 0.3), 0 4px 8px 3px rgb(0 0 0 / 0.15)",
		xl: "0 2px 3px 0 rgb(0 0 0 / 0.3), 0 6px 10px 4px rgb(0 0 0 / 0.15)",
		"2xl": "0 4px 4px 0 rgb(0 0 0 / 0.3), 0 8px 12px 6px rgb(0 0 0 / 0.15)"
	},
	bevel: {
		xs: BEVEL_OUT,
		sm: BEVEL_OUT,
		md: BEVEL_FRAME,
		lg: `${BEVEL_FRAME}, 2px 2px 0 0 rgb(0 0 0 / 0.5)`,
		xl: `${BEVEL_FRAME}, 3px 3px 0 0 rgb(0 0 0 / 0.5)`,
		"2xl": `${BEVEL_FRAME}, 4px 4px 0 0 rgb(0 0 0 / 0.5)`
	},
	flat: {
		xs: NO_SHADOW,
		sm: NO_SHADOW,
		md: NO_SHADOW,
		lg: NO_SHADOW,
		xl: NO_SHADOW,
		"2xl": NO_SHADOW
	}
};
/** The base radius a corner names, relative to the page's own; `null` when it IS the page's own (a scale of 1, or the `md` step). */
function baseRadius(c) {
	if ("px" in c) return px(c.px);
	const k = "scale" in c ? c.scale : RADIUS_MULTIPLIERS[c.radius];
	return k === 1 ? null : `calc(var(${HOST_RADIUS}) * ${k})`;
}
/**
* The base radius for one target. The page's own radius writes nothing at the root (Kitora's corners are the page's), and in a
* scope puts the page's back (a Kitora column inside a square Retro page). It is declared again on every {@link LANGUAGE_BOUNDARY}
* too, since src/styles.css resets `--radius` on `.light`.
*/
function baseRadiusDeclarations(language, target) {
	const value = baseRadius(language.slots.base.radius);
	if (value === null) return target === "root" ? [] : [["--radius", `var(${HOST_RADIUS})`]];
	return [["--radius", value]];
}
/**
* The base slot for one target: the radius, and the shadow scale as `--dk-base-shadow-<step>`. The page's own scale (`host`) writes
* nothing at the root (src/styles.css's fallbacks are its scale), and in a scope clears an outer language's (`initial` makes `var()`
* take its fallback again).
*/
function baseDeclarations(language, target) {
	const { shadows } = language.slots.base;
	const shadowDecls = shadows === "host" ? target === "root" ? [] : BASE_SHADOW_STEPS.map((step) => [`${SLOT_VAR_PREFIX}base-shadow-${step}`, "initial"]) : BASE_SHADOW_STEPS.map((step) => [`${SLOT_VAR_PREFIX}base-shadow-${step}`, SHADOW_SCALE_CSS[shadows][step]]);
	return [...baseRadiusDeclarations(language, target), ...shadowDecls];
}
/** A generated language's colour tokens for both schemes (overrides on top of the contrast-checked theme). */
function languageColors(language) {
	const tokens = language.tokens;
	if (tokens.source === "host") return null;
	const theme = buildTheme(tokens.config, {
		light: tokens.light,
		dark: tokens.dark
	});
	return {
		light: theme.light,
		dark: theme.dark
	};
}
/**
* Colour declarations for one scheme. A generated language writes its tokens and re-points the
* `--color-*` aliases (src/styles.css resolves those on :root, so without this anything reading
* `var(--color-primary)` would keep the host's colour). A host language writes nothing at the root (the
* page's own tokens stay) and, in a scope, reads back the host captures.
*/
function colorDeclarations(language, scheme, target) {
	const colors = languageColors(language);
	if (colors === null) return target === "root" ? [] : COLOR_TOKENS.flatMap((t) => [[`--${t}`, `var(${HOST_PREFIX}${t})`], [`--color-${t}`, `var(${HOST_PREFIX}${t})`]]);
	return COLOR_TOKENS.flatMap((t) => [[`--${t}`, formatOklch(colors[scheme][t])], [`--color-${t}`, `var(--${t})`]]);
}
function fontDeclarations(family, target) {
	if (family === "brand") return target === "root" ? [] : [["--font-sans", `var(${HOST_FONT}, ${BRAND_FONT})`], ["font-family", "var(--font-sans)"]];
	const stack = FONT_STACKS[family];
	return [
		["--font-sans", stack],
		["--default-font-family", stack],
		["font-family", stack]
	];
}
/** Everything a language sets for one scheme at one target: slot variables, colours, and (once, in light, inherited by dark) the font and the base slot. */
function languageDeclarations(language, scheme, target) {
	return [
		...slotDeclarations(language, scheme),
		...colorDeclarations(language, scheme, target),
		...scheme === "light" ? [...fontDeclarations(language.typography.family, target), ...baseDeclarations(language, target)] : []
	];
}
/** Escapes a value for a double-quoted CSS attribute selector. */
const attr = (v) => v.replace(/["\\]/g, "\\$&");
const block = (selector, decls) => `${selector} {\n${decls.map(([p, v]) => `  ${p}: ${v};`).join("\n")}\n}`;
/**
* Where a scheme or a theme can change below a language: a `dark` / `light` class or a ThemeScope. A
* custom property's `var()` is resolved on the element that declares it, so `--dk-tabs-selected:
* var(--background)` declared on <body> would carry body's background into a dark-pinned subtree. Slot
* variables are therefore declared again on every boundary, where they resolve against that subtree's
* own tokens, radius and spacing.
*/
const LANGUAGE_BOUNDARY = ":is(.dark, .light, [data-theme-scope])";
/** The element (or an ancestor) is dark and no closer `light` resets it: src/styles.css's `dark:` rule. */
const DARK_HERE = ":is(.dark, .dark *):not(.light, .light *)";
/**
* Cascade layers for the two targets, scope after root: a scope always sits inside the root, so the
* later layer makes the nearest language win whatever the selectors' specificity. Appended after
* Tailwind's layers; nothing unlayered declares these variables.
*/
const LANGUAGE_LAYERS = {
	root: "kitora-language.root",
	scope: "kitora-language.scope"
};
/**
* The selectors for a language: the element that carries its colours and font, and the element plus
* every boundary below it that carries its slot variables, per scheme. At the root the variables go
* on <body>, not <html>: a host may set tokens inline on <html> (a theme lab does), and inline styles
* beat any stylesheet, while a value on body wins by being closer (portals mount in body too).
*/
function languageSelectors(id) {
	const a = `[${LANGUAGE_ATTRIBUTE}="${attr(id)}"]`;
	return {
		root: {
			light: `:root${a} > body`,
			dark: `:root${a} > body${DARK_HERE}`
		},
		scope: {
			light: `${a}:not(:root)`,
			dark: `${a}:not(:root)${DARK_HERE}`
		}
	};
}
/** The host captures ({@link HOST_PREFIX}), resolved on <html>. */
function hostCaptureCss() {
	return block(":root", [
		...COLOR_TOKENS.map((t) => [`${HOST_PREFIX}${t}`, `var(--${t})`]),
		[HOST_FONT, "var(--font-sans)"],
		[HOST_RADIUS, "var(--radius)"]
	]);
}
/**
* One stylesheet for every language given: the host captures plus, per language and target (in its
* layer), the colours and font on the language's element and the slot variables there and on every
* {@link LANGUAGE_BOUNDARY} below it, light then dark. Install it once (the React layer renders it
* inline, so it is in the server HTML); then `data-language` on <html> or on any element picks the
* language below it.
*/
function languageCss(input) {
	const languages = input.flatMap((l) => {
		const complete = tryCompleteLanguage(l);
		return complete.ok ? [complete.language] : [];
	});
	const layers = ["root", "scope"].map((target) => {
		const blocks = languages.flatMap((language) => {
			const sel = languageSelectors(language.id)[target];
			const b = (scheme) => `${sel.light} ${LANGUAGE_BOUNDARY}${scheme === "dark" ? DARK_HERE : ""}`;
			return SCHEMES.flatMap((scheme) => [block(sel[scheme], languageDeclarations(language, scheme, target)), block(b(scheme), [...slotDeclarations(language, scheme), ...scheme === "light" ? baseRadiusDeclarations(language, target) : []])]);
		});
		return `@layer ${LANGUAGE_LAYERS[target]} {\n${blocks.join("\n")}\n}`;
	});
	return [
		`@layer ${LANGUAGE_LAYERS.root}, ${LANGUAGE_LAYERS.scope};`,
		hostCaptureCss(),
		...layers
	].join("\n");
}
/** Sets `data-language` on `el` (usually <html>) and returns a function that puts the previous value back. */
function applyLanguageToElement(el, id) {
	const previous = el.getAttribute(LANGUAGE_ATTRIBUTE);
	el.setAttribute(LANGUAGE_ATTRIBUTE, id);
	return () => {
		if (previous === null) el.removeAttribute(LANGUAGE_ATTRIBUTE);
		else el.setAttribute(LANGUAGE_ATTRIBUTE, previous);
	};
}
/**
* Suffix (after the language's storage key) of the stored copy of the active language's stylesheet: `<id>` + newline +
* its {@link languageCss}. The providers write it when the language settles; {@link languageBootScript} installs it before
* first paint, because the server HTML carries only the default language's stylesheet.
*/
const LANGUAGE_CSS_SUFFIX = ":css";
/** Id of the `<style>` the boot script installs from that copy; the provider removes it once its own stylesheet is in. */
const LANGUAGE_BOOT_STYLE_ID = "kitora-language-boot";
/** The stored copy of a language's stylesheet ({@link LANGUAGE_CSS_SUFFIX}). */
function languageCssRecord(id, css) {
	return `${id}\n${css}`;
}
/**
* A tiny script for the document <head> that sets `data-language` from storage before first paint, so
* a reload in a non-default language does not flash the default first. The server HTML carries the default
* language's stylesheet only, so the script also installs the stored copy of the chosen language's stylesheet
* (`storageKey` + {@link LANGUAGE_CSS_SUFFIX}) when it is for the same language.
*/
function languageBootScript(storageKey) {
	const key = JSON.stringify(storageKey);
	const cssKey = JSON.stringify(storageKey + LANGUAGE_CSS_SUFFIX);
	return `try{var l=localStorage.getItem(${key});if(l&&/^[a-z][a-z0-9-]*$/.test(l)){document.documentElement.setAttribute(${JSON.stringify(LANGUAGE_ATTRIBUTE)},l);var c=localStorage.getItem(${cssKey});if(c&&c.slice(0,l.length+1)===l+"\\n"){var s=document.createElement("style");s.id=${JSON.stringify(LANGUAGE_BOOT_STYLE_ID)};s.textContent=c.slice(l.length+1);document.head.appendChild(s)}}}catch(e){}`;
}
//#endregion
export { BASE_SHADOW_STEPS, LANGUAGE_ATTRIBUTE, LANGUAGE_BOOT_STYLE_ID, LANGUAGE_BOUNDARY, LANGUAGE_CSS_SUFFIX, LANGUAGE_LAYERS, LANGUAGE_STYLE_ID, SLOT_VAR_PREFIX, TRANSLUCENT_PANEL_OPACITY, applyLanguageToElement, baseDeclarations, languageBootScript, languageColors, languageCss, languageCssRecord, languageDeclarations, languageSelectors, slotDeclarations };
