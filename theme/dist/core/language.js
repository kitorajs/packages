import { COLOR_TOKENS } from "./theme.js";
//#region src/core/language.ts
/** The shared corners a slot may name instead of a value of its own: every input-like control and button, or every card, popover, menu and dialog. */
const CORNER_ROLES = ["control", "surface"];
/** The control sizes a button comes in, smallest first (the `size` prop's `xs` … `xl`; `md` is `default`). */
const CONTROL_SIZES = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl"
];
/** The sizes a switch comes in (the `size` prop: `sm`, `default`, and the opt-in `lg`). */
const SWITCH_SIZES = [
	"sm",
	"default",
	"lg"
];
/**
* The switch track's border on each side, in CSS pixels: the track is drawn with a 1px border (transparent
* unless the language gives an `edge`), so the thumb slides inside `width - 2 * SWITCH_BORDER`. A renderer
* with a different border width must say so; {@link validateLanguage} checks the thumb against this.
*/
const SWITCH_BORDER = 1;
/** The sizes a select trigger comes in (the `size` prop: `sm`, `default` and the opt-in `lg`); a native select is the `sm` size, or `default`. */
const SELECT_SIZES = [
	"sm",
	"default",
	"lg"
];
/** The three sizes a toggle comes in (the `size` prop: `sm`, `default`, `lg`). */
const TOGGLE_SIZES = [
	"sm",
	"default",
	"lg"
];
/** How a solid button is filled: one flat colour, or a soft top-to-bottom sheen (macOS push buttons). */
const BUTTON_FILLS = ["flat", "gradient"];
/** How much a control lifts off the page: a hairline shadow, a visible raised edge, or a classic 3D bevel (light top-left, dark bottom-right; fields and small controls sunken). */
const ELEVATIONS = [
	"none",
	"soft",
	"raised",
	"bevel"
];
/** What pressing a button does: nudge it down 1px (Kitora), or sink it with an inner shadow (macOS). */
const PRESS_STYLES = ["nudge", "inset"];
/**
* The keyboard-focus indicator: a solid ring (Kitora), a wider, softer halo (macOS), or an accent stroke along the
* bottom of a field with no ring (Windows 11). On a toggle (checkbox, radio, switch, slider, toggle) `underline` draws as
* `solid`: a stroke under a small control is not a focus indicator.
*/
const FOCUS_RINGS = [
	"solid",
	"soft",
	"underline"
];
/** A field's edge: flat, a faint inner top shadow that makes it read as recessed (macOS), or the classic sunken bevel (Retro). */
const BEVELS = [
	"none",
	"inset",
	"sunken"
];
/** How a tab list draws the selected tab: a raised segment in a track, or a line under it. */
const TABS_STYLES = ["segmented", "underline"];
/** A menu's surface: opaque, or see-through with the page blurred behind it (macOS). */
const SURFACES = ["solid", "translucent"];
/** Which colour a highlighted menu item takes: the quiet accent, or the brand colour (macOS). */
const HIGHLIGHTS = ["accent", "primary"];
/** Which side a menu's checkmark sits on. */
const CHECKMARK_SIDES = ["end", "start"];
/** Where a dialog appears: centred, or dropped from the top edge like a macOS sheet. */
const PRESENTATIONS = ["center", "sheet"];
/** A dialog footer: a tinted band with a top rule (Kitora), or plain (macOS). */
const FOOTER_STYLES = ["band", "plain"];
/**
* How popups and dialogs move: Kitora's quick fade and zoom (`subtle`), no entrance or exit movement (`none`), or a slower
* entrance that overshoots a little (`spring`; sliding panels and toasts only take a little longer, without the overshoot). A dialog presented as a sheet slides from the top edge (unless `none`) and eases
* out without overshoot. `prefers-reduced-motion` turns these animations off in every language.
*/
const MOTION_STYLES = [
	"subtle",
	"none",
	"spring"
];
/** Which font family the language sets: the theme's brand face, the OS's own, Windows' own (Segoe UI Variable first), or a monospace. */
const FONT_FAMILIES = [
	"brand",
	"system",
	"windows",
	"mono"
];
/** A tooltip's colours: inverted (the foreground colour with page-coloured text, Kitora), or a small popover-coloured panel with a hairline edge (macOS). */
const TOOLTIP_STYLES = ["inverse", "surface"];
/**
* A joined toggle group (no spacing between its items): items butted together with only the ends rounded (Kitora),
* or a segmented control, a filled track with every segment rounded inside it (macOS).
*/
const SEGMENT_STYLES = ["joined", "track"];
/** How the ends of a progress or meter bar are drawn: rounded (Kitora), or square (Retro, Terminal). */
const BAR_ENDS = ["round", "square"];
/** What a menu bar title takes under the pointer or while its menu is open: the quiet muted fill (Kitora), the accent, or the brand colour with its foreground (Retro). */
const BAR_HIGHLIGHTS = [
	"muted",
	"accent",
	"primary"
];
/** A pressed toolbar button: a brand tint with brand text (Kitora), a muted fill, or pressed into the classic sunken bevel (Retro). */
const TOOLBAR_PRESSED_STYLES = [
	"tint",
	"muted",
	"sunken"
];
/** An avatar's outline: a circle (Kitora), a rounded square that scales with the avatar (a quarter of its side), or a square (Retro). */
const AVATAR_SHAPES = [
	"circle",
	"squircle",
	"square"
];
/** A selected calendar day's outline: a circle (macOS, Material), a square (Retro, Terminal), or rounded by the slot's `cellCorner` (Kitora). */
const CALENDAR_SELECTED_SHAPES = [
	"circle",
	"square",
	"rounded"
];
/**
* How a calendar marks today: a ring in the selected colour (Material), a dot under the number, a bolder number in the text colour, or the
* number in the brand colour, semibold (`accent`, Kitora). A selected today takes the selected fill and keeps only its dot.
*/
const CALENDAR_TODAY_STYLES = [
	"ring",
	"dot",
	"bold",
	"accent"
];
/**
* How the days inside a range are joined: one band across the row with the ends cornered by `cellCorner` (Kitora), a band with fully
* round ends (a pill, macOS and Material), or no band at all, each day tinted on its own shape (Retro, Terminal).
*/
const CALENDAR_RANGE_BANDS = [
	"band",
	"pill",
	"none"
];
/** The weekday header's letters: as the locale writes them (`title`, "Mo Tu"), or in capitals ("MO TU"). */
const CALENDAR_WEEKDAY_CASES = ["upper", "title"];
/** The caption row: the month centred between the arrows (Kitora), or at the start with both arrows grouped at the end (macOS, Material). */
const CALENDAR_HEADERS = ["centered", "start"];
/**
* The shadow scale every part without a slot of its own wears (Tailwind's `shadow-xs` … `shadow-2xl`, which a host routes through
* `--dk-base-shadow-*`): the page's own scale (`host`, Kitora), a hairline edge under a soft drop (`crisp`: macOS, Windows 11,
* GNOME), Material's key-plus-ambient elevation levels (`tonal`), the classic 3D bevel, framed from `md` up (`bevel`: Retro), or no
* shadow at all (`flat`: Terminal).
*/
const SHADOW_SCALES = [
	"host",
	"crisp",
	"tonal",
	"bevel",
	"flat"
];
/**
* Whether the kits' own versions of a ui part follow its slot: `kit` leaves them their own look (the data grid's rules
* and hover, the upload kit's cards), `slot` gives them this slot's values. Kitora's language uses `kit`, so the kits
* look exactly as they do with no language; a language without the field loads as `kit`.
*/
const KIT_FOLLOWS = ["kit", "slot"];
/**
* How a selected row in a list or tree is drawn: each list's own look (`kit`, kitora: a tree's brand tint, a task row's lighter one),
* a brand tint under the text colour (`tint`), a neutral grey fill (`neutral`, Windows 11), the brand colour with its foreground (`solid`,
* a macOS source list, Retro's navy), or inverse video (`inverse`, Terminal). A row that carries its own coloured parts (a task row's
* status pills) takes a soft version of `solid` and `inverse`, so its parts keep their contrast.
*/
const LIST_SELECTIONS = [
	"kit",
	"tint",
	"neutral",
	"solid",
	"inverse"
];
/** A chip's outline (a tag, a filter chip, a token in a tags input, a status pill): each kit's own corner (`kit`, Kitora), a capsule (`pill`: macOS, GNOME), or square (Retro, Terminal). */
const CHIP_SHAPES = [
	"kit",
	"pill",
	"square"
];
/** A keyboard key cap (`Kbd`): each kit's own (`kit`, kitora: a hairline bottom edge), flat, raised off the page, or the classic bevel (Retro). */
const KEY_STYLES = [
	"kit",
	"flat",
	"raised",
	"bevel"
];
/**
* The text of a tinted status pill (a `StatusBadge`'s soft and outline variants): the tone's own colour (`kit`), or the text colour, the
* dot and the tint keeping the tone (`ink`: Retro, whose grey face leaves the tone colours under 4.5:1).
*/
const CHIP_TONE_TEXTS = ["kit", "ink"];
/**
* A message bubble's outline (ui `Bubble`, the ai-chat and chat kits' messages): Kitora's own corner (`kit`, the page's `2xl` radius, so it
* follows the base slot: Windows 11 and Material draw it in their own base corner), a rounder one (`round`, 18px: macOS Messages, GNOME), or
* square (`square`: Retro, Terminal; the tail is square too).
*/
const BUBBLE_SHAPES = [
	"kit",
	"round",
	"square"
];
/**
* The tail: the corner on the sender's side. Kitora's (`kit`, tighter, the page's `md` radius), none (`none`, all four corners alike), or a
* gentler one (`soft`, half the bubble's corner).
*/
const BUBBLE_TAILS = [
	"kit",
	"none",
	"soft"
];
/**
* The fill of one's own bubble (a default bubble on the inline end): the bubble's own fill (`kit`, Kitora's muted grey), the brand colour with
* its foreground (`primary`: macOS Messages, GNOME), a brand tint (`tinted`: Windows 11, Material), or the muted fill (`muted`).
*/
const BUBBLE_OWN_FILLS = [
	"kit",
	"primary",
	"tinted",
	"muted"
];
/**
* The colours of highlighted code: Kitora's own token colours (`kit`), or a palette after a platform's editor (`xcode` for macOS,
* `vscode` for Windows 11, `material`, `adwaita` for GNOME, `retro`, `terminal`) or GitHub's (`github`). Each is a light and a dark set,
* fitted to 4.5:1 on its own language's surfaces; the colours live in the DOM adapter, keyed by this name.
*/
const CODE_PALETTES = [
	"kit",
	"github",
	"xcode",
	"vscode",
	"material",
	"adwaita",
	"retro",
	"terminal"
];
/** How comments in code are set: italic (Kitora, Material) or upright. */
const CODE_COMMENT_STYLES = ["italic", "normal"];
/** A list row under the pointer: each list's own (`kit`), the muted fill, the accent fill, or nothing (macOS, Retro). */
const LIST_HOVERS = [
	"kit",
	"muted",
	"accent",
	"none"
];
/** The slot ids, in a stable order (adapters and guards iterate this list). */
const SLOT_IDS = [
	"button",
	"input",
	"tabs",
	"menu",
	"dialog",
	"checkbox",
	"radio",
	"switch",
	"textarea",
	"select",
	"popover",
	"tooltip",
	"sheet",
	"card",
	"badge",
	"slider",
	"toggle",
	"progress",
	"otp",
	"drawer",
	"menubar",
	"navigationMenu",
	"toolbar",
	"scrollbar",
	"command",
	"accordion",
	"alert",
	"avatar",
	"skeleton",
	"table",
	"calendar",
	"motion",
	"base",
	"list",
	"chip",
	"code",
	"bubble"
];
const ID_PATTERN = /^[a-z][a-z0-9-]*$/;
const COLOR_TOKEN_SET = /* @__PURE__ */ new Set(COLOR_TOKENS);
const check = (spec, run) => Object.assign(run, { spec });
/** A non-null, non-array object (what JSON objects parse to). */
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const field = (v, key) => isRecord(v) ? v[key] : void 0;
const positive = check({ kind: "length" }, (v, path, out) => {
	if (typeof v !== "number" || !Number.isFinite(v) || v <= 0) out.push(`${path}: expected a positive number`);
});
const unit = check({ kind: "amount" }, (v, path, out) => {
	if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 1) out.push(`${path}: expected a number from 0 to 1`);
});
const nonNegative = check({ kind: "blur" }, (v, path, out) => {
	if (typeof v !== "number" || !Number.isFinite(v) || v < 0) out.push(`${path}: expected a number ≥ 0`);
});
const weight = check({ kind: "weight" }, (v, path, out) => {
	if (typeof v !== "number" || !Number.isInteger(v) || v < 100 || v > 900) out.push(`${path}: expected a font weight from 100 to 900`);
});
const oneOf = (values) => check({
	kind: "enum",
	values
}, (v, path, out) => {
	if (typeof v !== "string" || !values.includes(v)) out.push(`${path}: expected one of ${values.join(", ")}`);
});
/** The radius steps a corner may name, smallest first. */
const RADIUS_NAMES = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl",
	"2xl",
	"3xl",
	"4xl"
];
/** A corner that may name a role (`roles`), or only a value of its own (the base slot's, which the roles resolve to). */
const cornerCheck = (roles) => check({
	kind: "corner",
	radii: RADIUS_NAMES,
	roles
}, (v, path, out) => {
	if (isRecord(v) && "radius" in v) return oneOf(RADIUS_NAMES)(v.radius, `${path}.radius`, out);
	if (isRecord(v) && "scale" in v) return nonNegative(v.scale, `${path}.scale`, out);
	if (isRecord(v) && "px" in v) return nonNegative(v.px, `${path}.px`, out);
	if (roles.length > 0 && isRecord(v) && "role" in v) return oneOf(roles)(v.role, `${path}.role`, out);
	out.push(`${path}: expected ${roles.length > 0 ? "{ radius }, { scale }, { px } or { role }" : "{ radius }, { scale } or { px }"}`);
});
const corner = cornerCheck(CORNER_ROLES);
const fixedCorner = cornerCheck([]);
const fill = check({
	kind: "fill",
	tokens: COLOR_TOKENS
}, (v, path, out) => {
	if (v === "none") return;
	if (!isRecord(v) || typeof v.token !== "string" || !COLOR_TOKEN_SET.has(v.token)) return void out.push(`${path}: expected "none" or { token } naming a colour token`);
	if (v.alpha !== void 0) unit(v.alpha, `${path}.alpha`, out);
});
const perScheme = (inner) => check({
	kind: "perScheme",
	of: inner.spec
}, (v, path, out) => {
	for (const s of ["light", "dark"]) inner(field(v, s), `${path}.${s}`, out);
});
const perSizes = (sizes) => (inner) => check({
	kind: "perSize",
	sizes,
	of: inner.spec
}, (v, path, out) => {
	for (const s of sizes) inner(field(v, s), `${path}.${s}`, out);
});
const perSize = perSizes(CONTROL_SIZES);
const perSwitchSize = perSizes(SWITCH_SIZES);
const perSelectSize = perSizes(SELECT_SIZES);
const perToggleSize = perSizes(TOGGLE_SIZES);
const bool = check({ kind: "bool" }, (v, path, out) => {
	if (typeof v !== "boolean") out.push(`${path}: expected true or false`);
});
/**
* Every field each slot must carry, with its check. This table IS the slot schema at runtime: a
* language read from JSON (an imported or browser-saved theme) is checked against it before use, and the
* guard test checks every registered language with it. `satisfies` ties it to the TypeScript types, so a
* field added to a slot interface without a check here fails to compile.
*/
const SLOT_SCHEMA = {
	button: {
		heights: perSize(positive),
		fontSizes: perSize(positive),
		fontWeight: weight,
		corner,
		fill: oneOf(BUTTON_FILLS),
		elevation: oneOf(ELEVATIONS),
		pressStyle: oneOf(PRESS_STYLES)
	},
	input: {
		height: positive,
		smallHeight: positive,
		largeHeight: positive,
		corner,
		surface: perScheme(fill),
		readOnly: perScheme(fill),
		bevel: oneOf(BEVELS),
		focusRing: oneOf(FOCUS_RINGS)
	},
	tabs: {
		style: oneOf(TABS_STYLES),
		height: positive,
		trackCorner: corner,
		tabCorner: corner,
		track: perScheme(fill),
		selected: perScheme(fill),
		selectedEdge: perScheme(fill),
		selectedElevation: oneOf(ELEVATIONS)
	},
	menu: {
		corner,
		itemCorner: corner,
		surface: oneOf(SURFACES),
		blur: nonNegative,
		highlight: oneOf(HIGHLIGHTS),
		checkmark: oneOf(CHECKMARK_SIDES),
		elevation: oneOf(ELEVATIONS)
	},
	dialog: {
		corner,
		presentation: oneOf(PRESENTATIONS),
		backdrop: unit,
		elevation: oneOf(ELEVATIONS),
		footer: oneOf(FOOTER_STYLES)
	},
	checkbox: {
		size: positive,
		smallSize: positive,
		largeSize: positive,
		corner,
		surface: perScheme(fill),
		edge: perScheme(fill),
		fill: oneOf(BUTTON_FILLS),
		elevation: oneOf(ELEVATIONS),
		markSize: positive,
		smallMarkSize: positive,
		largeMarkSize: positive,
		focusRing: oneOf(FOCUS_RINGS)
	},
	radio: {
		size: positive,
		surface: perScheme(fill),
		edge: perScheme(fill),
		fill: oneOf(BUTTON_FILLS),
		elevation: oneOf(ELEVATIONS),
		dotSize: positive,
		focusRing: oneOf(FOCUS_RINGS)
	},
	switch: {
		widths: perSwitchSize(positive),
		heights: perSwitchSize(positive),
		thumbs: perSwitchSize(positive),
		track: perScheme(fill),
		edge: perScheme(fill),
		trackOn: fill,
		thumb: perScheme(fill),
		thumbOn: perScheme(fill),
		thumbElevation: oneOf(ELEVATIONS),
		focusRing: oneOf(FOCUS_RINGS)
	},
	textarea: {
		minHeight: positive,
		corner,
		surface: perScheme(fill),
		bevel: oneOf(BEVELS),
		focusRing: oneOf(FOCUS_RINGS)
	},
	select: {
		heights: perSelectSize(positive),
		corner,
		smallCorner: corner,
		surface: perScheme(fill),
		darkHover: fill,
		elevation: oneOf(ELEVATIONS),
		focusRing: oneOf(FOCUS_RINGS)
	},
	popover: {
		corner,
		surface: oneOf(SURFACES),
		blur: nonNegative,
		elevation: oneOf(ELEVATIONS)
	},
	tooltip: {
		style: oneOf(TOOLTIP_STYLES),
		corner,
		fontSize: positive,
		arrow: bool,
		elevation: oneOf(ELEVATIONS)
	},
	sheet: {
		surface: oneOf(SURFACES),
		blur: nonNegative,
		elevation: oneOf(ELEVATIONS),
		backdrop: unit
	},
	card: {
		corner,
		surface: perScheme(fill),
		edge: perScheme(fill),
		elevation: oneOf(ELEVATIONS),
		footer: oneOf(FOOTER_STYLES),
		elevated: oneOf(ELEVATIONS),
		hoverEdge: perScheme(fill),
		hoverSurface: perScheme(fill),
		kits: oneOf(KIT_FOLLOWS)
	},
	badge: {
		height: positive,
		corner,
		fontSize: positive,
		fontWeight: weight
	},
	slider: {
		trackSize: positive,
		track: perScheme(fill),
		range: fill,
		thumbSize: positive,
		thumb: perScheme(fill),
		thumbEdge: perScheme(fill),
		thumbElevation: oneOf(ELEVATIONS),
		focusRing: oneOf(FOCUS_RINGS)
	},
	toggle: {
		heights: perToggleSize(positive),
		corner,
		smallCorner: corner,
		pressed: perScheme(fill),
		pressedElevation: oneOf(ELEVATIONS),
		pressedEdge: perScheme(fill),
		segments: oneOf(SEGMENT_STYLES),
		track: perScheme(fill),
		segmentCorner: corner,
		focusRing: oneOf(FOCUS_RINGS)
	},
	progress: {
		trackSize: positive,
		ends: oneOf(BAR_ENDS),
		track: perScheme(fill),
		indicator: fill,
		fill: oneOf(BUTTON_FILLS),
		bevel: oneOf(BEVELS)
	},
	otp: {
		size: positive,
		corner,
		surface: perScheme(fill),
		bevel: oneOf(BEVELS),
		focusRing: oneOf(FOCUS_RINGS)
	},
	drawer: {
		corner,
		surface: oneOf(SURFACES),
		blur: nonNegative,
		elevation: oneOf(ELEVATIONS),
		backdrop: unit,
		handle: fill
	},
	menubar: {
		corner,
		itemCorner: corner,
		surface: perScheme(fill),
		edge: perScheme(fill),
		highlight: oneOf(BAR_HIGHLIGHTS),
		fontWeight: weight
	},
	navigationMenu: {
		corner,
		hover: perScheme(fill),
		popupCorner: corner,
		backdrop: unit
	},
	toolbar: {
		corner,
		surface: perScheme(fill),
		edge: perScheme(fill),
		pressed: oneOf(TOOLBAR_PRESSED_STYLES)
	},
	scrollbar: {
		size: positive,
		ends: oneOf(BAR_ENDS),
		thumb: perScheme(fill),
		track: perScheme(fill),
		thumbElevation: oneOf(ELEVATIONS)
	},
	command: {
		corner,
		itemCorner: corner,
		surface: oneOf(SURFACES),
		blur: nonNegative
	},
	accordion: {
		divider: perScheme(fill),
		fontWeight: weight,
		hoverUnderline: bool,
		corner
	},
	alert: {
		corner,
		surface: perScheme(fill),
		edge: perScheme(fill),
		elevation: oneOf(ELEVATIONS)
	},
	avatar: {
		shape: oneOf(AVATAR_SHAPES),
		squareCorner: corner,
		fallback: perScheme(fill)
	},
	skeleton: {
		corner,
		fill: perScheme(fill),
		wave: perScheme(fill)
	},
	table: {
		headHeight: positive,
		headWeight: weight,
		divider: perScheme(fill),
		hover: perScheme(fill),
		selected: perScheme(fill),
		stripe: perScheme(fill),
		kits: oneOf(KIT_FOLLOWS)
	},
	calendar: {
		cell: positive,
		cellCorner: corner,
		selected: fill,
		selectedShape: oneOf(CALENDAR_SELECTED_SHAPES),
		today: oneOf(CALENDAR_TODAY_STYLES),
		rangeBand: oneOf(CALENDAR_RANGE_BANDS),
		weekdayCase: oneOf(CALENDAR_WEEKDAY_CASES),
		header: oneOf(CALENDAR_HEADERS),
		timeItemHeight: positive
	},
	motion: { style: oneOf(MOTION_STYLES) },
	base: {
		radius: fixedCorner,
		control: fixedCorner,
		surface: fixedCorner,
		shadows: oneOf(SHADOW_SCALES)
	},
	list: {
		corner,
		selection: oneOf(LIST_SELECTIONS),
		hover: oneOf(LIST_HOVERS)
	},
	chip: {
		shape: oneOf(CHIP_SHAPES),
		key: oneOf(KEY_STYLES),
		toneText: oneOf(CHIP_TONE_TEXTS)
	},
	code: {
		palette: oneOf(CODE_PALETTES),
		comments: oneOf(CODE_COMMENT_STYLES)
	},
	bubble: {
		shape: oneOf(BUBBLE_SHAPES),
		tail: oneOf(BUBBLE_TAILS),
		own: oneOf(BUBBLE_OWN_FILLS)
	}
};
/** A thumb that fits its track: narrower than the inside width (so it can travel) and no taller than the inside height. Only checked once each number is itself valid. */
function switchFit(data, out) {
	for (const size of SWITCH_SIZES) {
		const [w, h, t] = [
			field(field(data, "widths"), size),
			field(field(data, "heights"), size),
			field(field(data, "thumbs"), size)
		];
		if (![
			w,
			h,
			t
		].every((n) => typeof n === "number" && Number.isFinite(n) && n > 0)) continue;
		const [width, height, thumb] = [
			w,
			h,
			t
		];
		if (thumb >= width - 2) out.push(`slots.switch.thumbs.${size}: expected a thumb narrower than the track's inside width (${width - 2}, the width less 1px of border each side)`);
		if (thumb > height - 2) out.push(`slots.switch.thumbs.${size}: expected a thumb no taller than the track's inside height (${height - 2})`);
	}
}
/**
* Every problem with a value that claims to be a {@link DesignLanguage}; empty when it is one. Checks
* the id shape, every slot field (present and in range) and token references. For data from outside
* the type system: a theme imported from a file, read back from browser storage, or posted by a user.
*/
function validateLanguage(value) {
	const out = [];
	const id = field(value, "id");
	if (typeof id !== "string" || !ID_PATTERN.test(id)) out.push("id: expected lowercase letters, digits and dashes, starting with a letter");
	if (typeof field(value, "label") !== "string" || field(value, "label") === "") out.push("label: expected a non-empty string");
	oneOf(FONT_FAMILIES)(field(field(value, "typography"), "family"), "typography.family", out);
	const tokens = field(value, "tokens");
	const source = field(tokens, "source");
	if (source !== "host" && source !== "generated") out.push(`tokens.source: expected "host" or "generated"`);
	if (source === "generated" && !isRecord(field(tokens, "config"))) out.push("tokens.config: expected an object");
	const layout = field(value, "layout");
	if (layout !== void 0 && (typeof layout !== "string" || !ID_PATTERN.test(layout))) out.push("layout: expected a preset id");
	const slots = field(value, "slots");
	for (const slot of SLOT_IDS) {
		const schema = SLOT_SCHEMA[slot];
		const data = field(slots, slot);
		if (!isRecord(data)) {
			out.push(`slots.${slot}: missing`);
			continue;
		}
		for (const [name, check] of Object.entries(schema)) check(data[name], `slots.${slot}.${name}`, out);
	}
	switchFit(field(slots, "switch"), out);
	return out;
}
/** The slot field names per slot, from {@link SLOT_SCHEMA} (what the guard test compares adapters against). */
function slotFields(slot) {
	return Object.keys(SLOT_SCHEMA[slot]);
}
/** Each field of a slot with its spec, in schema order (what an editor draws a form from). */
function slotFieldSpecs(slot) {
	const schema = SLOT_SCHEMA[slot];
	return Object.entries(schema).map(([name, c]) => [name, c.spec]);
}
/** Creates a registry holding `initial` (and offering `options.loaders`); every language is validated on register, and an invalid one throws. */
function createLanguageRegistry(initial = [], options = {}) {
	const byId = /* @__PURE__ */ new Map();
	const loaders = /* @__PURE__ */ new Map();
	const loading = /* @__PURE__ */ new Map();
	/** Every id on offer, in registration order. */
	const order = [];
	const listeners = /* @__PURE__ */ new Set();
	let listed = null;
	let offered = null;
	const changed = () => {
		listed = null;
		offered = null;
		for (const listener of listeners) listener();
	};
	const add = (language) => {
		const problems = validateLanguage(language);
		if (problems.length > 0) throw new Error(`Invalid design language "${String(language.id)}":\n  ${problems.join("\n  ")}`);
		if (!byId.has(language.id) && !loaders.has(language.id)) order.push(language.id);
		byId.set(language.id, language);
	};
	const offer = (entry) => {
		if (!byId.has(entry.id) && !loaders.has(entry.id)) order.push(entry.id);
		loaders.set(entry.id, entry);
	};
	for (const language of initial) add(language);
	for (const entry of options.loaders ?? []) offer(entry);
	const list = () => listed ??= order.flatMap((id) => byId.get(id) ?? []);
	const fallback = () => {
		const first = (options.defaultId === void 0 ? void 0 : byId.get(options.defaultId)) ?? list()[0];
		if (!first) throw new Error("The language registry is empty: register at least one language");
		return first;
	};
	const load = (id) => {
		const ready = byId.get(id);
		if (ready) return Promise.resolve(ready);
		const entry = loaders.get(id);
		if (!entry) return Promise.resolve(void 0);
		let pending = loading.get(id);
		if (!pending) {
			pending = entry.load().then((language) => {
				if (language.id !== id) throw new Error(`The loader for design language "${id}" returned "${String(language.id)}"`);
				const kept = byId.get(id);
				if (kept) return kept;
				add(language);
				changed();
				return language;
			});
			loading.set(id, pending);
			pending.then(() => loading.delete(id), () => loading.delete(id));
		}
		return pending;
	};
	return {
		register: (language) => {
			add(language);
			changed();
		},
		get: (id) => byId.get(id),
		list,
		fallback,
		resolve: (id) => (id ? byId.get(id) : void 0) ?? fallback(),
		registerLoader: (entry) => {
			offer(entry);
			changed();
		},
		choices: () => offered ??= order.map((id) => ({
			id,
			label: byId.get(id)?.label ?? loaders.get(id)?.label ?? id
		})),
		has: (id) => byId.has(id) || loaders.has(id),
		load,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => void listeners.delete(listener);
		}
	};
}
//#endregion
export { AVATAR_SHAPES, BAR_ENDS, BAR_HIGHLIGHTS, BEVELS, BUBBLE_OWN_FILLS, BUBBLE_SHAPES, BUBBLE_TAILS, BUTTON_FILLS, CALENDAR_HEADERS, CALENDAR_RANGE_BANDS, CALENDAR_SELECTED_SHAPES, CALENDAR_TODAY_STYLES, CALENDAR_WEEKDAY_CASES, CHECKMARK_SIDES, CHIP_SHAPES, CHIP_TONE_TEXTS, CODE_COMMENT_STYLES, CODE_PALETTES, CONTROL_SIZES, CORNER_ROLES, ELEVATIONS, FOCUS_RINGS, FONT_FAMILIES, FOOTER_STYLES, HIGHLIGHTS, KEY_STYLES, KIT_FOLLOWS, LIST_HOVERS, LIST_SELECTIONS, MOTION_STYLES, PRESENTATIONS, PRESS_STYLES, RADIUS_NAMES, SEGMENT_STYLES, SELECT_SIZES, SHADOW_SCALES, SLOT_IDS, SLOT_SCHEMA, SURFACES, SWITCH_BORDER, SWITCH_SIZES, TABS_STYLES, TOGGLE_SIZES, TOOLBAR_PRESSED_STYLES, TOOLTIP_STYLES, createLanguageRegistry, isRecord, slotFieldSpecs, slotFields, validateLanguage };
