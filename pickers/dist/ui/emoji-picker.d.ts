import { DEFAULT_EMOJIS, DEFAULT_EMOJI_ITEMS, EmojiCategory, EmojiData, EmojiItem, EmojiSkinTone, EmojiSource } from "../core/emoji.js";
import "../core/index.js";
import { PickersMessages } from "./messages.js";
import { ReactNode } from "react";
import { PopoverAlign, PopoverSide } from "@kitora/overlay";
//#region src/ui/emoji-picker.d.ts
/** What `onPick` receives besides the glyph. */
export interface EmojiPickDetails {
  /** The picked item (its name, keywords and skins). */
  readonly item: EmojiItem;
  /** The skin tone the glyph was picked in: 0 is the default (yellow) glyph, 1 to 5 the tones light to dark. */
  readonly skin: number;
}
/** The grid as the roving source sees it: every category's emoji, each category padded to whole rows with `null` gaps. */
interface EmojiCells {
  readonly cells: readonly (EmojiItem | null)[];
  /** The padded index of each visible category's first cell. */
  readonly starts: readonly number[];
}
interface EmojiPickerContextValue {
  readonly data: EmojiData;
  /** `data` after the search: the results as one category, or nothing. */
  readonly visible: EmojiData;
  readonly query: string;
  readonly setQuery: (query: string) => void;
  readonly grid: EmojiCells;
  readonly columns: number;
  readonly itemLabel: (item: EmojiItem) => string;
  readonly pick: (item: EmojiItem) => void;
  /** The skin tone every item with skins shows and is picked in (0 to 5). */
  readonly skin: number;
  readonly setSkin: (skin: number) => void;
  /** Whether any emoji has skin variants (the skin-tone selector shows only then). */
  readonly hasSkins: boolean;
  /** Whether `item` is the chosen emoji (value mode); undefined when the picker has no value. */
  readonly isChosen: ((item: EmojiItem) => boolean) | undefined;
  /** The hovered or focused emoji, for the preview. */
  readonly active: EmojiItem | null;
  readonly setActive: (item: EmojiItem | null) => void;
  /** Moves focus to grid cell `index` (the Grid registers how). */
  readonly focusCell: (index: number) => void;
  readonly registerFocusCell: (focus: ((index: number) => void) | null) => void;
  /** A category to focus once the grid shows every category again (set by the category bar while a search is on). */
  readonly pendingCategory: number | null;
  readonly setPendingCategory: (index: number | null) => void;
  readonly ids: {
    readonly grid: string;
    readonly section: (index: number) => string;
    readonly heading: (index: number) => string;
  };
  readonly msg: PickersMessages;
}
/** The nearest `EmojiPicker.Root`'s state; throws outside one so a misplaced part fails loudly. */
export declare function useEmojiPickerContext(): EmojiPickerContextValue;
export interface EmojiPickerRootProps {
  /** Called when an emoji is picked, with its glyph and the item. */
  readonly onPick?: (emoji: string, details: EmojiPickDetails) => void;
  /**
   * The emoji offered: a flat list of glyphs or items (one unnamed category), or categories (`EmojiData`). A bare glyph of
   * the default set takes its English name.
   * @default DEFAULT_EMOJI_ITEMS
   */
  readonly emojis?: EmojiSource;
  /**
   * Emoji per row of the grid.
   * @default 8
   */
  readonly columns?: number;
  /** Each emoji button's accessible name; default the item's name ("thumbs up"). The chat kit passes `React ${emoji}`. */
  readonly itemLabel?: (item: EmojiItem) => string;
  /**
   * The recently used emoji (glyphs, newest first), shown as a first "Recently used" category; the host keeps the list
   * (state, storage) and passes it back. Leave undefined for no recents.
   */
  readonly recent?: readonly string[];
  /** Called after a pick with the new recent list: the picked glyph first, any other tone of it dropped, cut to `recentLimit`. */
  readonly onRecentChange?: (recent: readonly string[]) => void;
  /**
   * How many recently used emoji the list keeps.
   * @default 16
   */
  readonly recentLimit?: number;
  /** Controlled skin tone, 0 (default) to 5 (dark): every item with `skins` shows and is picked in it. */
  readonly skinTone?: number;
  /**
   * Initial skin tone when uncontrolled.
   * @default 0
   */
  readonly defaultSkinTone?: number;
  /** Called when the skin tone changes, with the new tone. */
  readonly onSkinToneChange?: (skin: number) => void;
  /** The chosen emoji (any tone of it), marked pressed in the grid; leave undefined for a picker without a value. */
  readonly value?: string | null;
  /** The parts (`.Search`, `.Categories`, `.Grid`, `.Empty`, `.Preview`, `.SkinTones`) or your own elements that read the state. */
  readonly children?: ReactNode;
}
/** The picker's state (data, search, the hovered emoji) for the parts inside it; renders no element of its own. */
declare function EmojiPickerRoot({ onPick, emojis, columns, itemLabel, recent, onRecentChange, recentLimit, skinTone, defaultSkinTone, onSkinToneChange, value: chosenValue, children }: EmojiPickerRootProps): import("react/jsx-runtime").JSX.Element;
/** The search box: filters by name and keywords; ArrowDown moves into the grid, Enter picks the first result. Reads the `input` slot (ui's `Input`). */
declare function EmojiPickerSearch({ className, placeholder }: {
  readonly className?: string;
  readonly placeholder?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The category bar: one button per named category (its first emoji as the icon), a roving toolbar; activating one scrolls its section into view and focuses its first emoji. */
declare function EmojiPickerCategories({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The emoji grid: one section per category (a `role="group"` named by its heading), one tab stop with roving arrows. */
declare function EmojiPickerGrid({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Shown, and announced through a polite live region, when a search finds nothing. */
declare function EmojiPickerEmpty({ className, children }: {
  readonly className?: string;
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The hovered or focused emoji, large, with its name (a visual aid: each button already carries its name). */
declare function EmojiPickerPreview({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The skin-tone selector: a radio group of six (default, then light to dark), one tab stop; arrows move and select, as a
 * radio group does. The tone applies to every emoji with `skins`, in the grid, the preview and what `onPick` receives.
 */
declare function EmojiPickerSkinTones({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Which optional parts a panel shows; each defaults to on for rich data (more than one category or more than 24 emoji). */
interface EmojiPickerLayoutProps {
  /** Show the search box; default on for more than one category or more than 24 emoji. */
  readonly search?: boolean;
  /** Show the preview footer; default on for more than one category or more than 24 emoji. */
  readonly preview?: boolean;
}
export interface EmojiPickerPanelProps extends Omit<EmojiPickerRootProps, "children">, EmojiPickerLayoutProps {
  /** The panel's accessible name (it becomes a named group); default none, as a host's own heading usually names it. */
  readonly label?: string;
  /** Extra classes for the panel box. */
  readonly className?: string;
}
/** The picker inline, without a popover (for embedding in a page, a sheet or your own overlay): search, categories, grid and preview as the data calls for. */
declare function EmojiPickerPanel({ search, preview, label, className, emojis, ...root }: EmojiPickerPanelProps): import("react/jsx-runtime").JSX.Element;
export interface EmojiPickerProps extends Omit<EmojiPickerRootProps, "children" | "value">, EmojiPickerLayoutProps {
  /** The content of the button that opens the picker; defaults to a smiley icon (or, in value mode, the chosen emoji). */
  readonly trigger?: ReactNode;
  /** The trigger's and the popover's accessible name; default the catalog's "Add reaction". */
  readonly label?: string;
  /**
   * Value mode ("pick an icon for this project"): the chosen emoji, controlled (null = none). The trigger shows it and the
   * grid marks it pressed. Value mode is on when any of `value`, `defaultValue`, `onChange`, `name` or `required` is set.
   */
  readonly value?: string | null;
  /** Value mode: the initial emoji when uncontrolled (null = none). */
  readonly defaultValue?: string | null;
  /** Value mode: called with the chosen glyph (toned, when a skin tone is set). */
  readonly onChange?: (emoji: string) => void;
  /** Value mode: posts the chosen glyph with a surrounding `<form>`; inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** The `form` the value posts into (a picker outside the `<form>` element). */
  readonly form?: string;
  /** Value mode: a surrounding `<form>` refuses to submit while nothing is chosen; focus moves to the trigger. */
  readonly required?: boolean;
  /** Whether the trigger is disabled (a disabled picker posts nothing). */
  readonly disabled?: boolean;
  /** Force the invalid look (a Field's error sets it too). */
  readonly invalid?: boolean;
  /** The trigger's id (a `<label htmlFor>` names it; inside a `Field` the Field's label does). */
  readonly id?: string;
  /** Controlled popover state. */
  readonly open?: boolean;
  /**
   * Whether the popover starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /**
   * Which side of the trigger the popover opens on.
   * @default "top"
   */
  readonly side?: PopoverSide;
  /**
   * How the popover lines up with the trigger.
   * @default "end"
   */
  readonly align?: PopoverAlign;
  /**
   * Close the popover when an emoji is picked.
   * @default true
   */
  readonly closeOnPick?: boolean;
}
/**
 * A popover of emoji behind a smiley button: the default quick set as one grid, or your `EmojiData` with search, a
 * category bar and a preview. Anchoring, Escape, outside press and focus return come from the overlay kit's `Popover`;
 * the arrows from the keyboard kit's roving focus. Picking calls `onPick` and closes. In value mode the trigger is a form
 * control that shows the chosen emoji, posts it under `name` and reports to a surrounding `Field`.
 */
declare function EmojiPickerPreset({ onPick, emojis, trigger, label, search, preview, value, defaultValue, onChange, name, form, required, disabled, invalid, id, open: openProp, defaultOpen, onOpenChange, side, align, closeOnPick, ...root }: EmojiPickerProps): import("react/jsx-runtime").JSX.Element;
/** The emoji picker preset plus its parts for composing your own (see the file header). */
export declare const EmojiPicker: typeof EmojiPickerPreset & {
  Root: typeof EmojiPickerRoot;
  Panel: typeof EmojiPickerPanel;
  Search: typeof EmojiPickerSearch;
  Categories: typeof EmojiPickerCategories;
  Grid: typeof EmojiPickerGrid;
  Empty: typeof EmojiPickerEmpty;
  Preview: typeof EmojiPickerPreview;
  SkinTones: typeof EmojiPickerSkinTones;
};
//#endregion
export { DEFAULT_EMOJIS, DEFAULT_EMOJI_ITEMS, type EmojiCategory, type EmojiData, type EmojiItem, type EmojiSkinTone, type EmojiSource };