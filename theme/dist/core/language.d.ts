import { RadiusName } from "./scales.js";
import { ColorToken, ColorTokens, ThemeConfig } from "./theme.js";
//#region src/core/language.d.ts
/** A length in CSS pixels (a renderer converts: points on native, cells in a terminal). */
export type Px = number;
/**
 * A corner radius of its own: a step of the theme's radius scale (so it follows the theme's base radius, as the
 * Kitora look does), a multiple of that base radius between the steps (`{ scale: 1.25 }`, Kitora's
 * square avatar), or a fixed size (macOS controls keep their radius whatever the theme says).
 */
export type FixedCorner = {
  readonly radius: RadiusName;
} | {
  readonly scale: number;
} | {
  readonly px: Px;
};
/** The shared corners a slot may name instead of a value of its own: every input-like control and button, or every card, popover, menu and dialog. */
export declare const CORNER_ROLES: readonly ["control", "surface"];
/** One of {@link CORNER_ROLES}. */
export type CornerRole = (typeof CORNER_ROLES)[number];
/**
 * A corner radius: a {@link FixedCorner}, or a shared role (`{ role: "control" }`) whose value the language's base slot holds
 * (`base.control`, `base.surface`), so one change there moves every slot that names it. Kitora's controls and surfaces name
 * their role; a language that really differs (macOS, Material, Retro) gives a slot a value of its own.
 */
export type Corner = FixedCorner | {
  readonly role: CornerRole;
};
/** A colour, always a reference to a theme token (optionally see-through), never a raw colour value. */
export interface Paint {
  readonly token: ColorToken;
  /** 0–1; omitted means opaque. */
  readonly alpha?: number;
}
/** A paint, or nothing painted (transparent). */
export type Fill = Paint | "none";
/** A value that differs between light and dark (a field fill that is white in light, tinted in dark). */
export interface PerScheme<T> {
  readonly light: T;
  readonly dark: T;
}
/** The control sizes a button comes in, smallest first (the `size` prop's `xs` … `xl`; `md` is `default`). */
export declare const CONTROL_SIZES: readonly ["xs", "sm", "md", "lg", "xl"];
/** One of a button's sizes, `xs` to `xl` (`md` is the `default` size). */
export type ControlSize = (typeof CONTROL_SIZES)[number];
/** One value per button size, keyed `xs` … `xl`. */
export type PerSize<T> = { readonly [S in ControlSize]: T; };
/** The sizes a switch comes in (the `size` prop: `sm`, `default`, and the opt-in `lg`). */
export declare const SWITCH_SIZES: readonly ["sm", "default", "lg"];
/** One of a switch's sizes: `sm`, `default` or `lg`. */
export type SwitchSize = (typeof SWITCH_SIZES)[number];
/**
 * The switch track's border on each side, in CSS pixels: the track is drawn with a 1px border (transparent
 * unless the language gives an `edge`), so the thumb slides inside `width - 2 * SWITCH_BORDER`. A renderer
 * with a different border width must say so; {@link validateLanguage} checks the thumb against this.
 */
export declare const SWITCH_BORDER: Px;
/** One value per switch size, keyed `sm`, `default`, `lg`. */
export type PerSwitchSize<T> = { readonly [S in SwitchSize]: T; };
/** The sizes a select trigger comes in (the `size` prop: `sm`, `default` and the opt-in `lg`); a native select is the `sm` size, or `default`. */
export declare const SELECT_SIZES: readonly ["sm", "default", "lg"];
/** One of a select trigger's sizes: `sm`, `default` or `lg`. */
export type SelectSize = (typeof SELECT_SIZES)[number];
/** One value per select size, keyed `sm`, `default`, `lg`. */
export type PerSelectSize<T> = { readonly [S in SelectSize]: T; };
/** The three sizes a toggle comes in (the `size` prop: `sm`, `default`, `lg`). */
export declare const TOGGLE_SIZES: readonly ["sm", "default", "lg"];
/** One of a toggle's sizes: `sm`, `default` or `lg`. */
export type ToggleSize = (typeof TOGGLE_SIZES)[number];
/** One value per toggle size, keyed `sm`, `default`, `lg`. */
export type PerToggleSize<T> = { readonly [S in ToggleSize]: T; };
/** How a solid button is filled: one flat colour, or a soft top-to-bottom sheen (macOS push buttons). */
export declare const BUTTON_FILLS: readonly ["flat", "gradient"];
/** How much a control lifts off the page: a hairline shadow, a visible raised edge, or a classic 3D bevel (light top-left, dark bottom-right; fields and small controls sunken). */
export declare const ELEVATIONS: readonly ["none", "soft", "raised", "bevel"];
/** What pressing a button does: nudge it down 1px (Kitora), or sink it with an inner shadow (macOS). */
export declare const PRESS_STYLES: readonly ["nudge", "inset"];
/**
 * The keyboard-focus indicator: a solid ring (Kitora), a wider, softer halo (macOS), or an accent stroke along the
 * bottom of a field with no ring (Windows 11). On a toggle (checkbox, radio, switch, slider, toggle) `underline` draws as
 * `solid`: a stroke under a small control is not a focus indicator.
 */
export declare const FOCUS_RINGS: readonly ["solid", "soft", "underline"];
/** A field's edge: flat, a faint inner top shadow that makes it read as recessed (macOS), or the classic sunken bevel (Retro). */
export declare const BEVELS: readonly ["none", "inset", "sunken"];
/** How a tab list draws the selected tab: a raised segment in a track, or a line under it. */
export declare const TABS_STYLES: readonly ["segmented", "underline"];
/** A menu's surface: opaque, or see-through with the page blurred behind it (macOS). */
export declare const SURFACES: readonly ["solid", "translucent"];
/** Which colour a highlighted menu item takes: the quiet accent, or the brand colour (macOS). */
export declare const HIGHLIGHTS: readonly ["accent", "primary"];
/** Which side a menu's checkmark sits on. */
export declare const CHECKMARK_SIDES: readonly ["end", "start"];
/** Where a dialog appears: centred, or dropped from the top edge like a macOS sheet. */
export declare const PRESENTATIONS: readonly ["center", "sheet"];
/** A dialog footer: a tinted band with a top rule (Kitora), or plain (macOS). */
export declare const FOOTER_STYLES: readonly ["band", "plain"];
/**
 * How popups and dialogs move: Kitora's quick fade and zoom (`subtle`), no entrance or exit movement (`none`), or a slower
 * entrance that overshoots a little (`spring`; sliding panels and toasts only take a little longer, without the overshoot). A dialog presented as a sheet slides from the top edge (unless `none`) and eases
 * out without overshoot. `prefers-reduced-motion` turns these animations off in every language.
 */
export declare const MOTION_STYLES: readonly ["subtle", "none", "spring"];
/** Which font family the language sets: the theme's brand face, the OS's own, Windows' own (Segoe UI Variable first), or a monospace. */
export declare const FONT_FAMILIES: readonly ["brand", "system", "windows", "mono"];
/** A tooltip's colours: inverted (the foreground colour with page-coloured text, Kitora), or a small popover-coloured panel with a hairline edge (macOS). */
export declare const TOOLTIP_STYLES: readonly ["inverse", "surface"];
/**
 * A joined toggle group (no spacing between its items): items butted together with only the ends rounded (Kitora),
 * or a segmented control, a filled track with every segment rounded inside it (macOS).
 */
export declare const SEGMENT_STYLES: readonly ["joined", "track"];
/** How the ends of a progress or meter bar are drawn: rounded (Kitora), or square (Retro, Terminal). */
export declare const BAR_ENDS: readonly ["round", "square"];
/** What a menu bar title takes under the pointer or while its menu is open: the quiet muted fill (Kitora), the accent, or the brand colour with its foreground (Retro). */
export declare const BAR_HIGHLIGHTS: readonly ["muted", "accent", "primary"];
/** A pressed toolbar button: a brand tint with brand text (Kitora), a muted fill, or pressed into the classic sunken bevel (Retro). */
export declare const TOOLBAR_PRESSED_STYLES: readonly ["tint", "muted", "sunken"];
/** An avatar's outline: a circle (Kitora), a rounded square that scales with the avatar (a quarter of its side), or a square (Retro). */
export declare const AVATAR_SHAPES: readonly ["circle", "squircle", "square"];
/** A selected calendar day's outline: a circle (macOS, Material), a square (Retro, Terminal), or rounded by the slot's `cellCorner` (Kitora). */
export declare const CALENDAR_SELECTED_SHAPES: readonly ["circle", "square", "rounded"];
/**
 * How a calendar marks today: a ring in the selected colour (Material), a dot under the number, a bolder number in the text colour, or the
 * number in the brand colour, semibold (`accent`, Kitora). A selected today takes the selected fill and keeps only its dot.
 */
export declare const CALENDAR_TODAY_STYLES: readonly ["ring", "dot", "bold", "accent"];
/**
 * How the days inside a range are joined: one band across the row with the ends cornered by `cellCorner` (Kitora), a band with fully
 * round ends (a pill, macOS and Material), or no band at all, each day tinted on its own shape (Retro, Terminal).
 */
export declare const CALENDAR_RANGE_BANDS: readonly ["band", "pill", "none"];
/** The weekday header's letters: as the locale writes them (`title`, "Mo Tu"), or in capitals ("MO TU"). */
export declare const CALENDAR_WEEKDAY_CASES: readonly ["upper", "title"];
/** The caption row: the month centred between the arrows (Kitora), or at the start with both arrows grouped at the end (macOS, Material). */
export declare const CALENDAR_HEADERS: readonly ["centered", "start"];
/**
 * The shadow scale every part without a slot of its own wears (Tailwind's `shadow-xs` … `shadow-2xl`, which a host routes through
 * `--dk-base-shadow-*`): the page's own scale (`host`, Kitora), a hairline edge under a soft drop (`crisp`: macOS, Windows 11,
 * GNOME), Material's key-plus-ambient elevation levels (`tonal`), the classic 3D bevel, framed from `md` up (`bevel`: Retro), or no
 * shadow at all (`flat`: Terminal).
 */
export declare const SHADOW_SCALES: readonly ["host", "crisp", "tonal", "bevel", "flat"];
/**
 * Whether the kits' own versions of a ui part follow its slot: `kit` leaves them their own look (the data grid's rules
 * and hover, the upload kit's cards), `slot` gives them this slot's values. Kitora's language uses `kit`, so the kits
 * look exactly as they do with no language; a language without the field loads as `kit`.
 */
export declare const KIT_FOLLOWS: readonly ["kit", "slot"];
/** One of {@link KIT_FOLLOWS}. */
export type KitFollow = (typeof KIT_FOLLOWS)[number];
/**
 * How a selected row in a list or tree is drawn: each list's own look (`kit`, kitora: a tree's brand tint, a task row's lighter one),
 * a brand tint under the text colour (`tint`), a neutral grey fill (`neutral`, Windows 11), the brand colour with its foreground (`solid`,
 * a macOS source list, Retro's navy), or inverse video (`inverse`, Terminal). A row that carries its own coloured parts (a task row's
 * status pills) takes a soft version of `solid` and `inverse`, so its parts keep their contrast.
 */
export declare const LIST_SELECTIONS: readonly ["kit", "tint", "neutral", "solid", "inverse"];
/** A chip's outline (a tag, a filter chip, a token in a tags input, a status pill): each kit's own corner (`kit`, Kitora), a capsule (`pill`: macOS, GNOME), or square (Retro, Terminal). */
export declare const CHIP_SHAPES: readonly ["kit", "pill", "square"];
/** A keyboard key cap (`Kbd`): each kit's own (`kit`, kitora: a hairline bottom edge), flat, raised off the page, or the classic bevel (Retro). */
export declare const KEY_STYLES: readonly ["kit", "flat", "raised", "bevel"];
/**
 * The text of a tinted status pill (a `StatusBadge`'s soft and outline variants): the tone's own colour (`kit`), or the text colour, the
 * dot and the tint keeping the tone (`ink`: Retro, whose grey face leaves the tone colours under 4.5:1).
 */
export declare const CHIP_TONE_TEXTS: readonly ["kit", "ink"];
/**
 * A message bubble's outline (ui `Bubble`, the ai-chat and chat kits' messages): Kitora's own corner (`kit`, the page's `2xl` radius, so it
 * follows the base slot: Windows 11 and Material draw it in their own base corner), a rounder one (`round`, 18px: macOS Messages, GNOME), or
 * square (`square`: Retro, Terminal; the tail is square too).
 */
export declare const BUBBLE_SHAPES: readonly ["kit", "round", "square"];
/**
 * The tail: the corner on the sender's side. Kitora's (`kit`, tighter, the page's `md` radius), none (`none`, all four corners alike), or a
 * gentler one (`soft`, half the bubble's corner).
 */
export declare const BUBBLE_TAILS: readonly ["kit", "none", "soft"];
/**
 * The fill of one's own bubble (a default bubble on the inline end): the bubble's own fill (`kit`, Kitora's muted grey), the brand colour with
 * its foreground (`primary`: macOS Messages, GNOME), a brand tint (`tinted`: Windows 11, Material), or the muted fill (`muted`).
 */
export declare const BUBBLE_OWN_FILLS: readonly ["kit", "primary", "tinted", "muted"];
/**
 * The colours of highlighted code: Kitora's own token colours (`kit`), or a palette after a platform's editor (`xcode` for macOS,
 * `vscode` for Windows 11, `material`, `adwaita` for GNOME, `retro`, `terminal`) or GitHub's (`github`). Each is a light and a dark set,
 * fitted to 4.5:1 on its own language's surfaces; the colours live in the DOM adapter, keyed by this name.
 */
export declare const CODE_PALETTES: readonly ["kit", "github", "xcode", "vscode", "material", "adwaita", "retro", "terminal"];
/** How comments in code are set: italic (Kitora, Material) or upright. */
export declare const CODE_COMMENT_STYLES: readonly ["italic", "normal"];
/** A list row under the pointer: each list's own (`kit`), the muted fill, the accent fill, or nothing (macOS, Retro). */
export declare const LIST_HOVERS: readonly ["kit", "muted", "accent", "none"];
/** One of {@link BUTTON_FILLS}: a flat fill or a top-to-bottom sheen. */
export type ButtonFill = (typeof BUTTON_FILLS)[number];
/** One of {@link ELEVATIONS}: how much a part lifts off the page. */
export type Elevation = (typeof ELEVATIONS)[number];
/** One of {@link PRESS_STYLES}: what pressing a button does. */
export type PressStyle = (typeof PRESS_STYLES)[number];
/** One of {@link FOCUS_RINGS}: the keyboard-focus indicator. */
export type FocusRing = (typeof FOCUS_RINGS)[number];
/** One of {@link BEVELS}: a field's edge. */
export type Bevel = (typeof BEVELS)[number];
/** One of {@link TABS_STYLES}: how the selected tab is drawn. */
export type TabsStyle = (typeof TABS_STYLES)[number];
/** One of {@link SURFACES}: an opaque or translucent surface. */
export type Surface = (typeof SURFACES)[number];
/** One of {@link HIGHLIGHTS}: the colour of a highlighted menu item. */
export type Highlight = (typeof HIGHLIGHTS)[number];
/** One of {@link CHECKMARK_SIDES}: which side a menu checkmark sits on. */
export type CheckmarkSide = (typeof CHECKMARK_SIDES)[number];
/** One of {@link PRESENTATIONS}: where a dialog appears. */
export type Presentation = (typeof PRESENTATIONS)[number];
/** One of {@link FOOTER_STYLES}: a banded or plain footer. */
export type FooterStyle = (typeof FOOTER_STYLES)[number];
/** One of {@link FONT_FAMILIES}: the font family a language sets. */
export type FontFamily = (typeof FONT_FAMILIES)[number];
/** One of {@link TOOLTIP_STYLES}: a tooltip's colours. */
export type TooltipStyle = (typeof TOOLTIP_STYLES)[number];
/** One of {@link MOTION_STYLES}: how popups and dialogs move. */
export type MotionStyle = (typeof MOTION_STYLES)[number];
/** One of {@link SEGMENT_STYLES}: how a joined toggle group draws. */
export type SegmentStyle = (typeof SEGMENT_STYLES)[number];
/** One of {@link BAR_ENDS}: round or square bar ends. */
export type BarEnds = (typeof BAR_ENDS)[number];
/** One of {@link BAR_HIGHLIGHTS}: a menu bar title's highlight. */
export type BarHighlight = (typeof BAR_HIGHLIGHTS)[number];
/** One of {@link TOOLBAR_PRESSED_STYLES}: how a pressed toolbar button draws. */
export type ToolbarPressedStyle = (typeof TOOLBAR_PRESSED_STYLES)[number];
/** One of {@link AVATAR_SHAPES}: an avatar's outline. */
export type AvatarShape = (typeof AVATAR_SHAPES)[number];
/** One of {@link CALENDAR_SELECTED_SHAPES}: a selected day's outline. */
export type CalendarSelectedShape = (typeof CALENDAR_SELECTED_SHAPES)[number];
/** One of {@link CALENDAR_TODAY_STYLES}: how a calendar marks today. */
export type CalendarToday = (typeof CALENDAR_TODAY_STYLES)[number];
/** One of {@link CALENDAR_RANGE_BANDS}: how the days of a range are joined. */
export type CalendarRangeBand = (typeof CALENDAR_RANGE_BANDS)[number];
/** One of {@link CALENDAR_WEEKDAY_CASES}: the weekday header's letter case. */
export type CalendarWeekdayCase = (typeof CALENDAR_WEEKDAY_CASES)[number];
/** One of {@link CALENDAR_HEADERS}: the caption row's layout. */
export type CalendarHeader = (typeof CALENDAR_HEADERS)[number];
/** One of {@link SHADOW_SCALES}: the shadow scale of parts without a slot. */
export type ShadowScale = (typeof SHADOW_SCALES)[number];
/** One of {@link LIST_SELECTIONS}: how a selected list row is drawn. */
export type ListSelection = (typeof LIST_SELECTIONS)[number];
/** One of {@link LIST_HOVERS}: a list row under the pointer. */
export type ListHover = (typeof LIST_HOVERS)[number];
/** One of {@link CHIP_SHAPES}: a chip's outline. */
export type ChipShape = (typeof CHIP_SHAPES)[number];
/** One of {@link KEY_STYLES}: a keyboard key cap's look. */
export type KeyStyle = (typeof KEY_STYLES)[number];
/** One of {@link CHIP_TONE_TEXTS}: a tinted status pill's text colour. */
export type ChipToneText = (typeof CHIP_TONE_TEXTS)[number];
/** One of {@link BUBBLE_SHAPES}: a message bubble's outline. */
export type BubbleShape = (typeof BUBBLE_SHAPES)[number];
/** One of {@link BUBBLE_TAILS}: a message bubble's tail corner. */
export type BubbleTail = (typeof BUBBLE_TAILS)[number];
/** One of {@link BUBBLE_OWN_FILLS}: the fill of one's own bubble. */
export type BubbleOwnFill = (typeof BUBBLE_OWN_FILLS)[number];
/** One of {@link CODE_PALETTES}: the colours of highlighted code. */
export type CodePalette = (typeof CODE_PALETTES)[number];
/** One of {@link CODE_COMMENT_STYLES}: how code comments are set. */
export type CodeCommentStyle = (typeof CODE_COMMENT_STYLES)[number];
/** Button (`@kitora/ui/button`). */
export interface ButtonSlot {
  /** Height per size; icon buttons are squares of the same size. */
  readonly heights: PerSize<Px>;
  /** Label font size per size. */
  readonly fontSizes: PerSize<Px>;
  /** CSS-style weight, 100–900. */
  readonly fontWeight: number;
  /** The button's corner radius. */
  readonly corner: Corner;
  /** A solid button's fill: flat, or a top-lit sheen. */
  readonly fill: ButtonFill;
  /** How much the button lifts off the page. */
  readonly elevation: Elevation;
  /** What pressing the button does. */
  readonly pressStyle: PressStyle;
}
/** Text input (`@kitora/ui/input`). */
export interface InputSlot {
  /** Height of the default size (no `size` prop, or `size="default"`). */
  readonly height: Px;
  /** Height of the opt-in `size="sm"` field. */
  readonly smallHeight: Px;
  /** Height of the opt-in `size="lg"` field. */
  readonly largeHeight: Px;
  /** The field's corner radius. */
  readonly corner: Corner;
  /** The field's own fill per scheme; `none` shows the surface behind it. */
  readonly surface: PerScheme<Fill>;
  /**
   * A read-only field's fill per scheme (it replaces `surface`, and the text area takes it too), so a value that cannot be
   * edited does not look editable; `none` shows the surface behind it. The field's text keeps 4.5:1 on it (contrast-tested).
   */
  readonly readOnly: PerScheme<Fill>;
  /** The field's edge: flat, recessed or sunken. */
  readonly bevel: Bevel;
  /** The keyboard-focus indicator. */
  readonly focusRing: FocusRing;
}
/** Tabs (`@kitora/ui/tabs`, the default `TabsList` variant; the explicit `line` variant keeps its look). */
export interface TabsSlot {
  /** Whether the selected tab is a raised segment in a track or a line under it. */
  readonly style: TabsStyle;
  /** Height of the tab list. */
  readonly height: Px;
  /** The track's corner (segmented only). */
  readonly trackCorner: Corner;
  /** Each tab's corner. */
  readonly tabCorner: Corner;
  /** The track behind the tabs (segmented only; underline draws none). */
  readonly track: PerScheme<Fill>;
  /** The selected tab's fill (segmented only). */
  readonly selected: PerScheme<Fill>;
  /**
   * The selected tab's edge, drawn as a 1px border (`none` = no visible edge). It is the tab's pressed edge: every
   * segmented language but Kitora gives one that reaches 3:1 against the track, since the selected fill alone
   * barely differs from it (an underline style shows the state with its indicator instead).
   */
  readonly selectedEdge: PerScheme<Fill>;
  /** How much the selected tab lifts off the track. */
  readonly selectedElevation: Elevation;
}
/** Dropdown, context and select menus (`@kitora/ui/dropdown-menu`, `context-menu`, and the popup of `select`). */
export interface MenuSlot {
  /** The menu panel's corner. */
  readonly corner: Corner;
  /** A menu item's corner. */
  readonly itemCorner: Corner;
  /** The panel's surface: opaque or translucent. */
  readonly surface: Surface;
  /** Blur radius behind a translucent surface; ignored when `surface` is `solid`. */
  readonly blur: Px;
  /** The colour a highlighted item takes. */
  readonly highlight: Highlight;
  /** Which side a checkmark sits on. */
  readonly checkmark: CheckmarkSide;
  /** How much the panel lifts off the page. */
  readonly elevation: Elevation;
}
/** Modal dialog (`@kitora/ui/dialog` and `@kitora/ui/alert-dialog`). */
export interface DialogSlot {
  /** The dialog's corner. */
  readonly corner: Corner;
  /** Where the dialog appears: centred, or dropped from the top like a sheet. */
  readonly presentation: Presentation;
  /** How dark the backdrop is, 0–1 (black at this opacity). */
  readonly backdrop: number;
  /** How much the dialog lifts off the page. */
  readonly elevation: Elevation;
  /** The footer: a tinted band with a top rule, or plain. */
  readonly footer: FooterStyle;
}
/**
 * Checkbox (`@kitora/ui/checkbox`). The box is square; a checked or mixed box is filled with the
 * primary colour, plus a sheen when `fill` is `gradient`.
 */
export interface CheckboxSlot {
  /** Side of the box (no `size` prop). */
  readonly size: Px;
  /** Side of the opt-in `size="sm"` box. */
  readonly smallSize: Px;
  /** Side of the opt-in `size="lg"` box. */
  readonly largeSize: Px;
  /** The box's corner. */
  readonly corner: Corner;
  /** The empty box's own fill per scheme; `none` shows the surface behind it. */
  readonly surface: PerScheme<Fill>;
  /** The box's 1px edge per scheme while empty (a checked box's edge is primary); non-text UI wants 3:1 against the page. */
  readonly edge: PerScheme<Fill>;
  /** Flat primary when checked, or a soft top-lit sheen over it (macOS). */
  readonly fill: ButtonFill;
  /** How much the box lifts off the page. */
  readonly elevation: Elevation;
  /** Side of the tick or dash drawn inside. */
  readonly markSize: Px;
  /** Side of the tick or dash inside a `size="sm"` box. */
  readonly smallMarkSize: Px;
  /** Side of the tick or dash inside a `size="lg"` box. */
  readonly largeMarkSize: Px;
  /** The keyboard-focus indicator. */
  readonly focusRing: FocusRing;
}
/** Radio button (`@kitora/ui/radio-group`, one `RadioGroupItem`). A circle with a dot when selected. */
export interface RadioSlot {
  /** Diameter of the circle. */
  readonly size: Px;
  /** The empty circle's own fill per scheme; `none` shows the surface behind it. */
  readonly surface: PerScheme<Fill>;
  /** The circle's 1px edge per scheme while empty (a selected circle's edge is primary); non-text UI wants 3:1 against the page. */
  readonly edge: PerScheme<Fill>;
  /** Flat primary when selected, or a soft top-lit sheen over it (macOS). */
  readonly fill: ButtonFill;
  /** How much the circle lifts off the page. */
  readonly elevation: Elevation;
  /** Diameter of the dot inside a selected circle. */
  readonly dotSize: Px;
  /** The keyboard-focus indicator. */
  readonly focusRing: FocusRing;
}
/** Switch (`@kitora/ui/switch`): a pill track with a round thumb that slides. */
export interface SwitchSlot {
  /** Track width per size. */
  readonly widths: PerSwitchSize<Px>;
  /** Track height per size. */
  readonly heights: PerSwitchSize<Px>;
  /**
   * Thumb diameter per size; it travels the track's inside width (`width - 2 * SWITCH_BORDER`) minus its
   * own, so it must be narrower than that and no taller than `height - 2 * SWITCH_BORDER`.
   */
  readonly thumbs: PerSwitchSize<Px>;
  /** The off track's fill per scheme. */
  readonly track: PerScheme<Fill>;
  /** The off track's 1px edge per scheme (`none` for no visible edge); non-text UI wants 3:1 against the page. */
  readonly edge: PerScheme<Fill>;
  /** The on track's fill. */
  readonly trackOn: Fill;
  /** The thumb's fill when off, per scheme. */
  readonly thumb: PerScheme<Fill>;
  /** The thumb's fill when on, per scheme. */
  readonly thumbOn: PerScheme<Fill>;
  /** How much the thumb lifts off the track. */
  readonly thumbElevation: Elevation;
  /** The keyboard-focus indicator. */
  readonly focusRing: FocusRing;
}
/** Multi-line text field (`@kitora/ui/textarea`); edge and focus match the single-line input. */
export interface TextareaSlot {
  /** The shortest the field gets (it grows with its text). */
  readonly minHeight: Px;
  /** The field's corner. */
  readonly corner: Corner;
  /** The field's own fill per scheme; `none` shows the surface behind it. */
  readonly surface: PerScheme<Fill>;
  /** The field's edge: flat, recessed or sunken. */
  readonly bevel: Bevel;
  /** The keyboard-focus indicator. */
  readonly focusRing: FocusRing;
}
/**
 * The closed field of a select (`@kitora/ui/select`'s `SelectTrigger`, and `@kitora/ui/native-select`, which is the `sm` size). Its
 * popup is a menu and reads the `menu` slot. The invalid state keeps Kitora's tints in every language.
 */
export interface SelectSlot {
  /** Height per size. */
  readonly heights: PerSelectSize<Px>;
  /** The `default` trigger's corner. */
  readonly corner: Corner;
  /** The `sm` trigger's and the native select's corner (the `sm` trigger caps it at 10px, as Kitora's always has). */
  readonly smallCorner: Corner;
  /** The field's own fill per scheme; `none` shows the surface behind it (a native select, which the platform draws, shows the page colour instead). */
  readonly surface: PerScheme<Fill>;
  /** The fill under the pointer in the dark scheme (in light the field keeps its fill, as Kitora's does); a little more opaque than the dark `surface`. */
  readonly darkHover: Fill;
  /** How much the closed field lifts off the page (`raised` is a pop-up button). */
  readonly elevation: Elevation;
  /** The keyboard-focus indicator. */
  readonly focusRing: FocusRing;
}
/** Popover (`@kitora/ui/popover`): a floating panel of content anchored to its trigger. */
export interface PopoverSlot {
  /** The panel's corner. */
  readonly corner: Corner;
  /** The panel's surface: opaque or translucent. */
  readonly surface: Surface;
  /** Blur radius behind a translucent surface; ignored when `surface` is `solid`. */
  readonly blur: Px;
  /** How much the panel lifts off the page. */
  readonly elevation: Elevation;
}
/** Tooltip (`@kitora/ui/tooltip`). */
export interface TooltipSlot {
  /** The tooltip's colours: inverted, or a popover-coloured panel. */
  readonly style: TooltipStyle;
  /** The tooltip's corner. */
  readonly corner: Corner;
  /** The tooltip text's font size. */
  readonly fontSize: Px;
  /** Whether the small pointer toward the trigger is drawn (it takes the fill, not the `surface` style's hairline edge). */
  readonly arrow: boolean;
  /** How much the tooltip lifts off the page. */
  readonly elevation: Elevation;
}
/** Sheet (`@kitora/ui/sheet`): a panel that slides in from an edge of the window. */
export interface SheetSlot {
  /** The panel's surface: opaque or translucent. */
  readonly surface: Surface;
  /** Blur radius behind a translucent surface; ignored when `surface` is `solid`. */
  readonly blur: Px;
  /** How much the panel lifts off the page. */
  readonly elevation: Elevation;
  /** How dark the backdrop behind it is, 0–1 (black at this opacity; Kitora draws none). */
  readonly backdrop: number;
}
/** Card (`@kitora/ui/card`): a grouped surface with an optional footer. */
export interface CardSlot {
  /** The card's corner. */
  readonly corner: Corner;
  /** The card's fill per scheme. */
  readonly surface: PerScheme<Fill>;
  /** Its 1px edge per scheme (`none` for no visible edge). */
  readonly edge: PerScheme<Fill>;
  /** How much the default card lifts off the page. */
  readonly elevation: Elevation;
  /** The footer: a tinted band with a top rule, or plain. */
  readonly footer: FooterStyle;
  /** The lift of the opt-in `elevated` variant (kitora: `soft`, a hairline with a short soft drop). */
  readonly elevated: Elevation;
  /** An interactive card's edge under the pointer, per scheme (a hover affordance, so no 3:1 is required of it). */
  readonly hoverEdge: PerScheme<Fill>;
  /**
   * A choice card's fill under the pointer when it is enabled and not chosen, per scheme (`@kitora/ui`'s radio and
   * checkbox cards; written as `--dk-card-bg-hover`). A hover affordance, so no contrast ratio is required of it.
   */
  readonly hoverSurface: PerScheme<Fill>;
  /** Whether the kits' own cards (the upload kit's queue, library, player and viewer panels and its media tiles) take this slot's corner, fill and edge (`slot`) or keep their own (`kit`). */
  readonly kits: KitFollow;
}
/** Badge (`@kitora/ui/badge`); the variant colours stay Kitora's. */
export interface BadgeSlot {
  /** The badge's height. */
  readonly height: Px;
  /** The badge's corner. */
  readonly corner: Corner;
  /** The badge text's font size. */
  readonly fontSize: Px;
  /** CSS-style weight, 100–900. */
  readonly fontWeight: number;
}
/** Slider (`@kitora/ui/slider`). The thumb is a white knob unless the language gives it a fill. */
export interface SliderSlot {
  /** Thickness of the track. */
  readonly trackSize: Px;
  /** The unfilled track per scheme. */
  readonly track: PerScheme<Fill>;
  /** The filled part of the track. */
  readonly range: Fill;
  /** Diameter of the thumb. */
  readonly thumbSize: Px;
  /**
   * The thumb's fill per scheme. Here `none` means the white knob every language drew before this field existed (a
   * transparent knob would show the track through it, which no language wants): no colour token is white in both
   * schemes, and the contract never carries a raw colour, so white is the adapter's to draw. Kitora keeps it.
   */
  readonly thumb: PerScheme<Fill>;
  /** The thumb's 1px edge per scheme; it needs 3:1 against the page, since the thumb's fill (white by default) may not. */
  readonly thumbEdge: PerScheme<Fill>;
  /** How much the thumb lifts off the track. */
  readonly thumbElevation: Elevation;
  /** The keyboard-focus indicator. */
  readonly focusRing: FocusRing;
}
/** Toggle and ToggleGroup (`@kitora/ui/toggle`, `@kitora/ui/toggle-group`); a group with no spacing is a segmented control. */
export interface ToggleSlot {
  /** Height (and minimum width) per size. */
  readonly heights: PerToggleSize<Px>;
  /** The `default` and `lg` toggle's corner, and a joined group's ends. */
  readonly corner: Corner;
  /** The `sm` toggle's corner (capped at 12px on a toggle and 10px on a group, as Kitora's always have). */
  readonly smallCorner: Corner;
  /** A pressed toggle's fill per scheme. */
  readonly pressed: PerScheme<Fill>;
  /** How much a pressed toggle lifts (or sinks). */
  readonly pressedElevation: Elevation;
  /**
   * A pressed toggle's 1px edge per scheme, drawn inside its box so nothing moves (`none` = no edge). A pressed
   * fill alone is often barely lighter or darker than what it sits on, so every language but Kitora gives an
   * edge that reaches 3:1 against the page (or the segmented track) to show the state.
   */
  readonly pressedEdge: PerScheme<Fill>;
  /** How a group with no spacing draws: joined items, or a segmented track. */
  readonly segments: SegmentStyle;
  /** The segmented track per scheme (`track` only). */
  readonly track: PerScheme<Fill>;
  /** Each segment's corner inside the track (`track` only). */
  readonly segmentCorner: Corner;
  /** The keyboard-focus indicator. */
  readonly focusRing: FocusRing;
}
/** Progress and Meter (`@kitora/ui/progress`, `@kitora/ui/meter`): a track with a filled part. */
export interface ProgressSlot {
  /** Thickness of the track. */
  readonly trackSize: Px;
  /** Rounded or square ends of the track (the bar is clipped to them). */
  readonly ends: BarEnds;
  /** The unfilled track per scheme. */
  readonly track: PerScheme<Fill>;
  /** The filled part; it needs 3:1 against the page, since it carries the value. */
  readonly indicator: Fill;
  /** The filled part flat, or with a soft top-lit sheen (macOS). */
  readonly fill: ButtonFill;
  /** The track's edge: flat, a faint recess (macOS), or the classic sunken bevel (Retro). */
  readonly bevel: Bevel;
}
/** One-time-code field (`@kitora/ui/otp-field`): one square box per character. */
export interface OtpSlot {
  /** Side of each box. */
  readonly size: Px;
  /** Each box's corner. */
  readonly corner: Corner;
  /** A box's own fill per scheme; `none` shows the surface behind it. */
  readonly surface: PerScheme<Fill>;
  /** A box's edge: flat, recessed or sunken. */
  readonly bevel: Bevel;
  /** The keyboard-focus indicator. */
  readonly focusRing: FocusRing;
}
/** Drawer (`@kitora/ui/drawer`): a panel swiped in from an edge, rounded on the edge that faces the page. */
export interface DrawerSlot {
  /** The corners on the edge that faces the page (the top of a bottom drawer). */
  readonly corner: Corner;
  /** The panel's surface: opaque or translucent. */
  readonly surface: Surface;
  /** Blur radius behind a translucent surface; ignored when `surface` is `solid`. */
  readonly blur: Px;
  /** How much the panel lifts off the page. */
  readonly elevation: Elevation;
  /** How dark the backdrop behind it is, 0–1 (black at this opacity). */
  readonly backdrop: number;
  /** The grab handle at the top of a bottom drawer (`none` hides it); decoration, so it needs no contrast minimum. */
  readonly handle: Fill;
}
/** Menubar (`@kitora/ui/menubar`): the bar and its titles; its menus read the `menu` slot. */
export interface MenubarSlot {
  /** The bar's corner. */
  readonly corner: Corner;
  /** A title's corner. */
  readonly itemCorner: Corner;
  /** The bar's fill per scheme. */
  readonly surface: PerScheme<Fill>;
  /** The bar's 1px edge per scheme (`none` for no visible edge). */
  readonly edge: PerScheme<Fill>;
  /** A title under the pointer, focused, or with its menu open. */
  readonly highlight: BarHighlight;
  /** The titles' CSS-style weight, 100–900. */
  readonly fontWeight: number;
}
/**
 * NavigationMenu (`@kitora/ui/navigation-menu`): the triggers and links in the bar, the popup they open and the optional backdrop
 * behind it. The popup's fill, blur and shade follow the `popover` slot; its corner is its own (a navigation popup is larger than a popover).
 */
export interface NavigationMenuSlot {
  /** A trigger's and a link's corner. */
  readonly corner: Corner;
  /** A trigger or link under the pointer or focused, per scheme (`none` for no fill); the text keeps its own colour. */
  readonly hover: PerScheme<Fill>;
  /** The popup's corner. */
  readonly popupCorner: Corner;
  /** How dark the optional backdrop behind an open popup is, 0–1 (black at this opacity). */
  readonly backdrop: number;
}
/** Toolbar (`@kitora/ui/toolbar`): the bar around the buttons (which read the `button` slot) and a pressed toggle in it. */
export interface ToolbarSlot {
  /** The bar's corner. */
  readonly corner: Corner;
  /** The bar's fill per scheme. */
  readonly surface: PerScheme<Fill>;
  /** The bar's 1px edge per scheme (`none` for no visible edge). */
  readonly edge: PerScheme<Fill>;
  /** How a pressed toggle button in the bar is drawn. */
  readonly pressed: ToolbarPressedStyle;
}
/** ScrollArea (`@kitora/ui/scroll-area`): its scrollbars. */
export interface ScrollbarSlot {
  /** The scrollbar's thickness (the thumb is 1px in from each side). */
  readonly size: Px;
  /** Round or square ends of the thumb. */
  readonly ends: BarEnds;
  /** The thumb per scheme. */
  readonly thumb: PerScheme<Fill>;
  /** The track behind it per scheme. `none` overlays the content (Kitora); a painted track is a classic scroller, and the content is kept clear of it. */
  readonly track: PerScheme<Fill>;
  /** How much the thumb lifts off the track. */
  readonly thumbElevation: Elevation;
}
/** Command (`@kitora/ui/command`): the palette's panel and its rows (the selected row keeps the muted fill). */
export interface CommandSlot {
  /** The palette panel's corner. */
  readonly corner: Corner;
  /** A row's corner (inside a dialog a row keeps its own). */
  readonly itemCorner: Corner;
  /** The panel's surface: opaque or translucent. */
  readonly surface: Surface;
  /** Blur radius behind a translucent surface; ignored when `surface` is `solid`. */
  readonly blur: Px;
}
/** Accordion (`@kitora/ui/accordion`): rows divided by rules, each with a title that opens it. */
export interface AccordionSlot {
  /** The rule between rows per scheme (`none` for no visible rule). */
  readonly divider: PerScheme<Fill>;
  /** The titles' CSS-style weight, 100–900. */
  readonly fontWeight: number;
  /** Whether a title is underlined under the pointer (Kitora's link-like rows). */
  readonly hoverUnderline: boolean;
  /** The corner of a title's focus ring. */
  readonly corner: Corner;
}
/** Alert (`@kitora/ui/alert`): an inline message box; the variant colours stay Kitora's. */
export interface AlertSlot {
  /** The box's corner. */
  readonly corner: Corner;
  /** The box's fill per scheme. */
  readonly surface: PerScheme<Fill>;
  /** Its 1px edge per scheme (`none` for no visible edge). */
  readonly edge: PerScheme<Fill>;
  /** How much the box lifts off the page. */
  readonly elevation: Elevation;
}
/** Avatar (`@kitora/ui/avatar`, with its fallback, group count and image). */
export interface AvatarSlot {
  /** The avatar's outline when no `shape` is asked for. */
  readonly shape: AvatarShape;
  /** The corner of an avatar asked for as `shape="square"` (whatever the language's own shape). */
  readonly squareCorner: Corner;
  /** The fallback's fill (initials or an icon in muted text) per scheme. */
  readonly fallback: PerScheme<Fill>;
}
/** Skeleton (`@kitora/ui/skeleton`): a placeholder block while content loads. */
export interface SkeletonSlot {
  /** The block's corner. */
  readonly corner: Corner;
  /** Its fill per scheme. */
  readonly fill: PerScheme<Fill>;
  /** The band that sweeps across a skeleton in the feedback kit's `wave` animation, per scheme (`none` for no visible band). */
  readonly wave: PerScheme<Fill>;
}
/** Table (`@kitora/ui/table`): its header row and the rows' rules and fills (the text stays the foreground). */
export interface TableSlot {
  /** The header row's height. */
  readonly headHeight: Px;
  /** The header labels' CSS-style weight, 100–900. */
  readonly headWeight: number;
  /** The rule under each row per scheme (`none` for no visible rule). */
  readonly divider: PerScheme<Fill>;
  /** A row under the pointer (or with a row inside it expanded) per scheme; `none` is transparent, so a row's own colour clears under the pointer. */
  readonly hover: PerScheme<Fill>;
  /** A selected row (`data-state="selected"`) per scheme. */
  readonly selected: PerScheme<Fill>;
  /** Every other body row per scheme (`none` for no stripes); laid over the row's own fill as an image layer, so a row a caller colours keeps it, and skipped on a selected row. */
  readonly stripe: PerScheme<Fill>;
  /** Whether the kits' own tables (the data grid) take this slot's header height and weight, rules, hover, selection and stripes (`slot`) or keep their own (`kit`). */
  readonly kits: KitFollow;
}
/**
 * Calendar (`@kitora/pickers`: the `Calendar` day grid and its month, quarter and year grids, the `TimeList` / `TimeColumns` options, and
 * every picker built on them, the DatePicker, its presets and the SlotPicker). The field, the popover, the phone sheet and the buttons around
 * a calendar read the `input`, `popover`, `drawer` and `button` slots; this slot is only what has no other home.
 */
export interface CalendarSlot {
  /** The side of one day cell; the day button inside is 4px smaller (a 2px gutter, so the range band stays continuous). */
  readonly cell: Px;
  /** The corner of a period cell (month, quarter, year), a time option, the caption button, and a `band`'s ends; a `rounded` day too. */
  readonly cellCorner: Corner;
  /** The selected day's (and period's and time's) fill; its text takes the token's own foreground. It needs 3:1 on the page. */
  readonly selected: Fill;
  /** A selected day's outline. */
  readonly selectedShape: CalendarSelectedShape;
  /** How today is marked. */
  readonly today: CalendarToday;
  /** How the days inside a range are joined. */
  readonly rangeBand: CalendarRangeBand;
  /** The weekday header's letter case. */
  readonly weekdayCase: CalendarWeekdayCase;
  /** The caption row's layout. */
  readonly header: CalendarHeader;
  /** The height of one option in a time list or a time column. */
  readonly timeItemHeight: Px;
}
/**
 * Motion: `@kitora/ui`'s menus, popover, hover card, tooltip, select, combobox / autocomplete popup, dialog and alert dialog and their
 * backdrops (enter and exit animations); the drawer, side sheet, navigation menu and toasts scale their own transition times by it (`none`
 * makes them instant, `spring` a little slower). The kits' own surfaces keep their own timing.
 */
export interface MotionSlot {
  /** How popups and dialogs move. */
  readonly style: MotionStyle;
}
/**
 * The base: the look of every part that has no slot of its own (the kits' panels, rows, chips and windows, and every hard-coded
 * `rounded-*` and `shadow-*` class). It works through the page's own scales rather than per component: `radius` sets the base radius
 * every `rounded-*` class is a multiple of, and `shadows` swaps the whole shadow scale. `{ scale: 1 }` with `host` (Kitora)
 * keeps the page's own radius and shadows, so nothing changes.
 */
export interface BaseSlot {
  /** The base radius (`--radius`): `{ scale: k }` is k times the page's own, `{ px }` a fixed one (0 squares every corner), `{ radius }` the page's own at that step. */
  readonly radius: FixedCorner;
  /** The corner every slot naming `{ role: "control" }` gets: the input-like controls and buttons, at every size, so controls of one height always match. */
  readonly control: FixedCorner;
  /** The corner every slot naming `{ role: "surface" }` gets: cards, popovers, menus, dialogs and the other floating or framed panels. */
  readonly surface: FixedCorner;
  /** The shadow scale every part without a slot wears. */
  readonly shadows: ShadowScale;
}
/**
 * Rows in the kits' lists and trees that are not menus (`@kitora/collections` TreeView and TreeSelect, the task-list rows, the
 * tabster outliner, the notification inbox): the row corner, how a selected row is drawn and what the pointer does to a row.
 */
export interface ListSlot {
  /** A row's corner. */
  readonly corner: Corner;
  /** How a selected row is drawn. */
  readonly selection: ListSelection;
  /** What the pointer does to a row. */
  readonly hover: ListHover;
}
/**
 * Chips and keys: the display kit's `Tag` and `StatusBadge`, the collections chips (a tags input's tokens, a multi-select's picks), the ui
 * `FilterBar` chips, and the keyboard kit's `Kbd` key caps. A key takes the chip's square shape too.
 */
export interface ChipSlot {
  /** A chip's outline. */
  readonly shape: ChipShape;
  /** How a keyboard key cap is drawn. */
  readonly key: KeyStyle;
  /** The text colour of a tinted status pill. */
  readonly toneText: ChipToneText;
}
/**
 * Message bubbles: ui's `Bubble`, which the ai-chat and chat kits' messages draw through. `kit` everywhere writes nothing,
 * so every bubble keeps Kitora's look.
 */
export interface BubbleSlot {
  /** The bubble's outline. */
  readonly shape: BubbleShape;
  /** The corner on the sender's side. */
  readonly tail: BubbleTail;
  /** The fill of one's own (inline-end) bubble. */
  readonly own: BubbleOwnFill;
}
/**
 * Code: the token colours of every code display through the highlighting seam (the display kit's `CodeBlock` and `CodeTabs`,
 * the editors' `HighlightedCode`, markdown preview and rich-text code blocks, ai-chat's code blocks) and of the editors' CodeMirror editor,
 * which reads the same colours, so an editor and a read-only block look alike.
 */
export interface CodeSlot {
  /** The token colours: Kitora's own (`kit`) or a platform editor's palette. */
  readonly palette: CodePalette;
  /** Comments in italic or upright. */
  readonly comments: CodeCommentStyle;
}
/** Every slot a language fills, keyed by slot id. A language must fill all of them (see {@link validateLanguage}). */
export interface LanguageSlots {
  /** Button. */
  readonly button: ButtonSlot;
  /** Single-line text input. */
  readonly input: InputSlot;
  /** Tabs. */
  readonly tabs: TabsSlot;
  /** Dropdown, context and select menus. */
  readonly menu: MenuSlot;
  /** Dialog and alert dialog. */
  readonly dialog: DialogSlot;
  /** Checkbox. */
  readonly checkbox: CheckboxSlot;
  /** Radio button. */
  readonly radio: RadioSlot;
  /** Switch. */
  readonly switch: SwitchSlot;
  /** Multi-line text field. */
  readonly textarea: TextareaSlot;
  /** A select's closed field. */
  readonly select: SelectSlot;
  /** Popover. */
  readonly popover: PopoverSlot;
  /** Tooltip. */
  readonly tooltip: TooltipSlot;
  /** Sheet. */
  readonly sheet: SheetSlot;
  /** Card. */
  readonly card: CardSlot;
  /** Badge. */
  readonly badge: BadgeSlot;
  /** Slider. */
  readonly slider: SliderSlot;
  /** Toggle and toggle group. */
  readonly toggle: ToggleSlot;
  /** Progress and meter bars. */
  readonly progress: ProgressSlot;
  /** One-time-code field. */
  readonly otp: OtpSlot;
  /** Drawer. */
  readonly drawer: DrawerSlot;
  /** Menubar. */
  readonly menubar: MenubarSlot;
  /** Navigation menu. */
  readonly navigationMenu: NavigationMenuSlot;
  /** Toolbar. */
  readonly toolbar: ToolbarSlot;
  /** Scroll area scrollbars. */
  readonly scrollbar: ScrollbarSlot;
  /** Command palette. */
  readonly command: CommandSlot;
  /** Accordion. */
  readonly accordion: AccordionSlot;
  /** Alert. */
  readonly alert: AlertSlot;
  /** Avatar. */
  readonly avatar: AvatarSlot;
  /** Skeleton. */
  readonly skeleton: SkeletonSlot;
  /** Table. */
  readonly table: TableSlot;
  /** Calendar and the pickers built on it. */
  readonly calendar: CalendarSlot;
  /** Popup and dialog motion. */
  readonly motion: MotionSlot;
  /** The base radius and shadow scale of parts without a slot. */
  readonly base: BaseSlot;
  /** List and tree rows. */
  readonly list: ListSlot;
  /** Chips and key caps. */
  readonly chip: ChipSlot;
  /** Code: the token colours of every code display and the code editor. */
  readonly code: CodeSlot;
  /** Message bubbles. */
  readonly bubble: BubbleSlot;
}
/** The slot ids, in a stable order (adapters and guards iterate this list). */
export declare const SLOT_IDS: readonly ["button", "input", "tabs", "menu", "dialog", "checkbox", "radio", "switch", "textarea", "select", "popover", "tooltip", "sheet", "card", "badge", "slider", "toggle", "progress", "otp", "drawer", "menubar", "navigationMenu", "toolbar", "scrollbar", "command", "accordion", "alert", "avatar", "skeleton", "table", "calendar", "motion", "base", "list", "chip", "code", "bubble"];
/** One slot id, a key of {@link LanguageSlots}. */
export type SlotId = (typeof SLOT_IDS)[number];
/**
 * Where a language's colours come from.
 * - `host`: keep the page's own tokens (src/styles.css, a ThemeProvider theme, a theme lab). This is how
 *   the default language changes nothing for anyone who does not switch.
 * - `generated`: a theme built by {@link buildTheme} from a seed (so every text pair is contrast-checked),
 *   with optional per-token overrides per scheme, passed to buildTheme as its overrides: a surface or text
 *   token is used as given and the fills are fitted against it; a `primary` or `destructive` override is the
 *   fill's seed. Labels and the ring are taken as given, not re-checked.
 */
export type LanguageTokens = {
  readonly source: "host";
} | {
  readonly source: "generated";
  readonly config: Partial<ThemeConfig>;
  readonly light?: Partial<ColorTokens>;
  readonly dark?: Partial<ColorTokens>;
};
/** A language's typography. */
export interface LanguageTypography {
  readonly family: FontFamily;
}
/** A complete design language. */
export interface DesignLanguage {
  /** Stable id; lowercase letters, digits and dashes (it becomes an attribute value and a storage value). */
  readonly id: string;
  /** What a picker shows. */
  readonly label: string;
  readonly description?: string;
  readonly tokens: LanguageTokens;
  readonly typography: LanguageTypography;
  readonly slots: LanguageSlots;
  /**
   * The layout preset this language uses (`LAYOUT_PRESETS`, e.g. `macos-titlebar`), by id. None, or an id this version
   * has no preset for (a language saved by a later version), means `kitora`: `layoutFor(language)` falls back, and the
   * language stays valid. An app hands each of the preset's values to the windows, shell and sidebar kits.
   */
  readonly layout?: string;
}
/** One problem with a language, as `path: message` (e.g. `slots.button.heights.md: expected a positive number`). */
export type LanguageProblem = string;
/**
 * What a slot field holds, as data an editor can draw a control from (the customizer builds its form from these):
 * a length in px, an amount from 0 to 1, a blur in px (0 allowed), a font weight, a yes/no, one of a closed list, a corner,
 * a paint, a value per scheme, or a value per control size.
 */
export type FieldSpec = {
  readonly kind: "length";
} | {
  readonly kind: "amount";
} | {
  readonly kind: "blur";
} | {
  readonly kind: "weight";
} | {
  readonly kind: "bool";
} | {
  readonly kind: "enum";
  readonly values: readonly string[];
} | {
  readonly kind: "corner";
  readonly radii: readonly RadiusName[];
  readonly roles: readonly CornerRole[];
} | {
  readonly kind: "fill";
  readonly tokens: readonly ColorToken[];
} | {
  readonly kind: "perScheme";
  readonly of: FieldSpec;
} | {
  readonly kind: "perSize";
  readonly sizes: readonly string[];
  readonly of: FieldSpec;
};
/** A field's check, carrying the spec it checks (one source for validation and for an editor). */
type Check = ((value: unknown, path: string, out: LanguageProblem[]) => void) & {
  readonly spec: FieldSpec;
};
/** A non-null, non-array object (what JSON objects parse to). */
export declare const isRecord: (v: unknown) => v is Readonly<Record<string, unknown>>;
/** The radius steps a corner may name, smallest first. */
export declare const RADIUS_NAMES: readonly RadiusName[];
/**
 * Every field each slot must carry, with its check. This table IS the slot schema at runtime: a
 * language read from JSON (an imported or browser-saved theme) is checked against it before use, and the
 * guard test checks every registered language with it. `satisfies` ties it to the TypeScript types, so a
 * field added to a slot interface without a check here fails to compile.
 */
export declare const SLOT_SCHEMA: {
  readonly button: {
    readonly heights: Check;
    readonly fontSizes: Check;
    readonly fontWeight: Check;
    readonly corner: Check;
    readonly fill: Check;
    readonly elevation: Check;
    readonly pressStyle: Check;
  };
  readonly input: {
    readonly height: Check;
    readonly smallHeight: Check;
    readonly largeHeight: Check;
    readonly corner: Check;
    readonly surface: Check;
    readonly readOnly: Check;
    readonly bevel: Check;
    readonly focusRing: Check;
  };
  readonly tabs: {
    readonly style: Check;
    readonly height: Check;
    readonly trackCorner: Check;
    readonly tabCorner: Check;
    readonly track: Check;
    readonly selected: Check;
    readonly selectedEdge: Check;
    readonly selectedElevation: Check;
  };
  readonly menu: {
    readonly corner: Check;
    readonly itemCorner: Check;
    readonly surface: Check;
    readonly blur: Check;
    readonly highlight: Check;
    readonly checkmark: Check;
    readonly elevation: Check;
  };
  readonly dialog: {
    readonly corner: Check;
    readonly presentation: Check;
    readonly backdrop: Check;
    readonly elevation: Check;
    readonly footer: Check;
  };
  readonly checkbox: {
    readonly size: Check;
    readonly smallSize: Check;
    readonly largeSize: Check;
    readonly corner: Check;
    readonly surface: Check;
    readonly edge: Check;
    readonly fill: Check;
    readonly elevation: Check;
    readonly markSize: Check;
    readonly smallMarkSize: Check;
    readonly largeMarkSize: Check;
    readonly focusRing: Check;
  };
  readonly radio: {
    readonly size: Check;
    readonly surface: Check;
    readonly edge: Check;
    readonly fill: Check;
    readonly elevation: Check;
    readonly dotSize: Check;
    readonly focusRing: Check;
  };
  readonly switch: {
    readonly widths: Check;
    readonly heights: Check;
    readonly thumbs: Check;
    readonly track: Check;
    readonly edge: Check;
    readonly trackOn: Check;
    readonly thumb: Check;
    readonly thumbOn: Check;
    readonly thumbElevation: Check;
    readonly focusRing: Check;
  };
  readonly textarea: {
    readonly minHeight: Check;
    readonly corner: Check;
    readonly surface: Check;
    readonly bevel: Check;
    readonly focusRing: Check;
  };
  readonly select: {
    readonly heights: Check;
    readonly corner: Check;
    readonly smallCorner: Check;
    readonly surface: Check;
    readonly darkHover: Check;
    readonly elevation: Check;
    readonly focusRing: Check;
  };
  readonly popover: {
    readonly corner: Check;
    readonly surface: Check;
    readonly blur: Check;
    readonly elevation: Check;
  };
  readonly tooltip: {
    readonly style: Check;
    readonly corner: Check;
    readonly fontSize: Check;
    readonly arrow: Check;
    readonly elevation: Check;
  };
  readonly sheet: {
    readonly surface: Check;
    readonly blur: Check;
    readonly elevation: Check;
    readonly backdrop: Check;
  };
  readonly card: {
    readonly corner: Check;
    readonly surface: Check;
    readonly edge: Check;
    readonly elevation: Check;
    readonly footer: Check;
    readonly elevated: Check;
    readonly hoverEdge: Check;
    readonly hoverSurface: Check;
    readonly kits: Check;
  };
  readonly badge: {
    readonly height: Check;
    readonly corner: Check;
    readonly fontSize: Check;
    readonly fontWeight: Check;
  };
  readonly slider: {
    readonly trackSize: Check;
    readonly track: Check;
    readonly range: Check;
    readonly thumbSize: Check;
    readonly thumb: Check;
    readonly thumbEdge: Check;
    readonly thumbElevation: Check;
    readonly focusRing: Check;
  };
  readonly toggle: {
    readonly heights: Check;
    readonly corner: Check;
    readonly smallCorner: Check;
    readonly pressed: Check;
    readonly pressedElevation: Check;
    readonly pressedEdge: Check;
    readonly segments: Check;
    readonly track: Check;
    readonly segmentCorner: Check;
    readonly focusRing: Check;
  };
  readonly progress: {
    readonly trackSize: Check;
    readonly ends: Check;
    readonly track: Check;
    readonly indicator: Check;
    readonly fill: Check;
    readonly bevel: Check;
  };
  readonly otp: {
    readonly size: Check;
    readonly corner: Check;
    readonly surface: Check;
    readonly bevel: Check;
    readonly focusRing: Check;
  };
  readonly drawer: {
    readonly corner: Check;
    readonly surface: Check;
    readonly blur: Check;
    readonly elevation: Check;
    readonly backdrop: Check;
    readonly handle: Check;
  };
  readonly menubar: {
    readonly corner: Check;
    readonly itemCorner: Check;
    readonly surface: Check;
    readonly edge: Check;
    readonly highlight: Check;
    readonly fontWeight: Check;
  };
  readonly navigationMenu: {
    readonly corner: Check;
    readonly hover: Check;
    readonly popupCorner: Check;
    readonly backdrop: Check;
  };
  readonly toolbar: {
    readonly corner: Check;
    readonly surface: Check;
    readonly edge: Check;
    readonly pressed: Check;
  };
  readonly scrollbar: {
    readonly size: Check;
    readonly ends: Check;
    readonly thumb: Check;
    readonly track: Check;
    readonly thumbElevation: Check;
  };
  readonly command: {
    readonly corner: Check;
    readonly itemCorner: Check;
    readonly surface: Check;
    readonly blur: Check;
  };
  readonly accordion: {
    readonly divider: Check;
    readonly fontWeight: Check;
    readonly hoverUnderline: Check;
    readonly corner: Check;
  };
  readonly alert: {
    readonly corner: Check;
    readonly surface: Check;
    readonly edge: Check;
    readonly elevation: Check;
  };
  readonly avatar: {
    readonly shape: Check;
    readonly squareCorner: Check;
    readonly fallback: Check;
  };
  readonly skeleton: {
    readonly corner: Check;
    readonly fill: Check;
    readonly wave: Check;
  };
  readonly table: {
    readonly headHeight: Check;
    readonly headWeight: Check;
    readonly divider: Check;
    readonly hover: Check;
    readonly selected: Check;
    readonly stripe: Check;
    readonly kits: Check;
  };
  readonly calendar: {
    readonly cell: Check;
    readonly cellCorner: Check;
    readonly selected: Check;
    readonly selectedShape: Check;
    readonly today: Check;
    readonly rangeBand: Check;
    readonly weekdayCase: Check;
    readonly header: Check;
    readonly timeItemHeight: Check;
  };
  readonly motion: {
    readonly style: Check;
  };
  readonly base: {
    readonly radius: Check;
    readonly control: Check;
    readonly surface: Check;
    readonly shadows: Check;
  };
  readonly list: {
    readonly corner: Check;
    readonly selection: Check;
    readonly hover: Check;
  };
  readonly chip: {
    readonly shape: Check;
    readonly key: Check;
    readonly toneText: Check;
  };
  readonly code: {
    readonly palette: Check;
    readonly comments: Check;
  };
  readonly bubble: {
    readonly shape: Check;
    readonly tail: Check;
    readonly own: Check;
  };
};
/**
 * Every problem with a value that claims to be a {@link DesignLanguage}; empty when it is one. Checks
 * the id shape, every slot field (present and in range) and token references. For data from outside
 * the type system: a theme imported from a file, read back from browser storage, or posted by a user.
 */
export declare function validateLanguage(value: unknown): readonly LanguageProblem[];
/** The slot field names per slot, from {@link SLOT_SCHEMA} (what the guard test compares adapters against). */
export declare function slotFields(slot: SlotId): readonly string[];
/** Each field of a slot with its spec, in schema order (what an editor draws a form from). */
export declare function slotFieldSpecs(slot: SlotId): readonly (readonly [string, FieldSpec])[];
/** A language on offer, by id and label: enough for a picker to list it before its data has loaded. */
export interface LanguageChoice {
  readonly id: string;
  readonly label: string;
}
/** Loads a language's data (typically a dynamic `import()` of its module). */
export type LanguageLoader = () => Promise<DesignLanguage>;
/** A language offered through a loader: its id and label up front, its data when {@link LanguageRegistry.load} asks. */
export interface LanguageLoaderEntry extends LanguageChoice {
  readonly load: LanguageLoader;
}
/**
 * The languages an app offers. Built-ins and an app's own register the same way; the first registered
 * one is the default unless `defaultId` says otherwise. A language is offered with its data (`register`)
 * or through a loader (`registerLoader`): the synchronous reads (`get`, `list`, `fallback`, `resolve`) see
 * the languages whose data is in, and `load` brings a lazily offered one in. A registry is a plain object
 * with no hidden state outside it, so two providers (or a test) never share one by accident; a provider
 * re-reads it when it changes (`subscribe`).
 */
export interface LanguageRegistry {
  /** Adds a language, or replaces the one with its id. Throws on an invalid language (with every problem listed). */
  readonly register: (language: DesignLanguage) => void;
  readonly get: (id: string) => DesignLanguage | undefined;
  /** Every language whose data is in, in registration order. */
  readonly list: () => readonly DesignLanguage[];
  /** The language to use when nothing is chosen (or the chosen id is unknown). */
  readonly fallback: () => DesignLanguage;
  /** `get(id)`, or the fallback when `id` is missing or unknown (a stale stored choice). */
  readonly resolve: (id: string | null | undefined) => DesignLanguage;
  /** Offers a language whose data loads on demand; a language already registered with that id keeps its data. */
  readonly registerLoader: (entry: LanguageLoaderEntry) => void;
  /** Every language on offer, loaded or not, in registration order: what a picker lists. */
  readonly choices: () => readonly LanguageChoice[];
  /** Whether `id` is on offer, loaded or not. */
  readonly has: (id: string) => boolean;
  /**
   * The language with `id`, its loader run first (once) when its data is not in yet; `undefined` for an id not on
   * offer. Rejects when the loader fails or returns a language that is invalid or has another id (a later call tries again).
   */
  readonly load: (id: string) => Promise<DesignLanguage | undefined>;
  /** Calls `listener` after every change (a language registered or loaded); returns the unsubscribe. */
  readonly subscribe: (listener: () => void) => () => void;
}
/** Options for {@link createLanguageRegistry}. */
export interface LanguageRegistryOptions {
  /** The default language's id; default the first registered. The default must be registered with its data. */
  readonly defaultId?: string;
  /** Languages offered through loaders, after `initial`. */
  readonly loaders?: readonly LanguageLoaderEntry[];
}
/** Creates a registry holding `initial` (and offering `options.loaders`); every language is validated on register, and an invalid one throws. */
export declare function createLanguageRegistry(initial?: readonly DesignLanguage[], options?: LanguageRegistryOptions): LanguageRegistry;
//#endregion
export {};