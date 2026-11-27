import { KeyboardEvent } from "react";
//#region src/react/keys.d.ts
/** One row of a key table. */
export interface KeyTableEntry {
  /** A single chord in the keyboard kit's grammar ("Escape", "Alt+ArrowUp", "Mod+A", "Space", "*"). */
  readonly keys: string;
  /** Skip the row unless this holds (open / closed, multiple mode, …). */
  readonly when?: boolean;
  /** Default true: the matched press is `preventDefault`ed before `run`. */
  readonly preventDefault?: boolean;
  readonly run: () => void;
}
/**
 * Runs the first row of `table` that the press matches and returns true, or
 * returns false when none does (and when the event was already handled).
 */
export declare function runKeyTable(event: KeyboardEvent<Element>, table: readonly KeyTableEntry[]): boolean;
/**
 * True when a key press comes from a text field inside the element whose table handles it (an inline
 * rename input in a tree row): such keys are the field's, and a container's table skips them. A table
 * on the field itself (a combobox input) still runs, since there the field is the element.
 */
export declare function fromTextField(event: KeyboardEvent<Element>): boolean;
//#endregion