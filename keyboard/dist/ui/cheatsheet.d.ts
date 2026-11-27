import { CompiledRule } from "../core/keymap.js";
import { Keyboard } from "../core/keyboard.js";
//#region src/ui/cheatsheet.d.ts
/** One command in the sheet. */
export interface CheatsheetEntry {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  /** Key texts, highest priority first. */
  readonly keys: readonly string[];
  /** Works on the current screen (visible, enabled, a binding's `when` holds). */
  readonly active: boolean;
}
/** One category of the cheatsheet with its entries, from `groupCheatsheet`. */
export interface CheatsheetGroup {
  /** The category heading (`Other` for commands without one). */
  readonly category: string;
  /** The commands in this category. */
  readonly entries: readonly CheatsheetEntry[];
}
/**
 * The rules that would fire now, highest priority first: page rules whose
 * `when` holds, minus those a higher live rule on the same keys beats (a user
 * override or a plugin shadowing a default), and minus single-character
 * bindings while the WCAG 2.1.4 switch has them off (K129). What "active here"
 * means for the cheatsheet and the held-modifier panel (K108, K114).
 */
export declare function liveRules(keyboard: Keyboard): CompiledRule[];
/** Every command with at least one key, with whether it is active now (K108); keys in display order, live ones first. */
export declare function cheatsheetEntries(keyboard: Keyboard): CheatsheetEntry[];
/** Filters (active only unless `all`, fuzzy `query` over title, category, id and keys) and groups by category in first-seen order. */
export declare function groupCheatsheet(entries: readonly CheatsheetEntry[], query: string, all: boolean): CheatsheetGroup[];
export interface CheatsheetPanelProps {
  /** Entries to show; default: computed now (pass a captured list from a dialog). */
  readonly entries?: readonly CheatsheetEntry[];
  /** Extra classes for the panel. */
  readonly className?: string;
  /** Whether the filter field takes focus on mount. */
  readonly autoFocus?: boolean;
}
/** The cheatsheet content inline: search, "show all", grouped columns. */
export declare function CheatsheetPanel({ entries, className, autoFocus }: CheatsheetPanelProps): import("react/jsx-runtime").JSX.Element;
export interface CheatsheetProps {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Called when the dialog asks to open or close, with the new state. */
  readonly onOpenChange: (open: boolean) => void;
  /**
   * The dialog's heading.
   * @default "Keyboard shortcuts"
   */
  readonly title?: string;
}
/** The layer id the cheatsheet pushes while open (rules with `overlay: CHEATSHEET_LAYER` work inside it). */
export declare const CHEATSHEET_LAYER = "keyboard.cheatsheet";
/** The "?" overlay: a modal dialog with the panel, the active set captured at open (K107). */
export declare function Cheatsheet({ open, onOpenChange, title }: CheatsheetProps): import("react/jsx-runtime").JSX.Element;
//#endregion