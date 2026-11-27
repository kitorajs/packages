import { FieldNode } from "@kitora/form/core";
//#region src/core/catalog.d.ts
/** Palette groups, in display order. */
export declare const PALETTE_GROUPS: readonly ["Input", "Choice", "Date and time", "Advanced", "Layout"];
/** A palette group name, one of `PALETTE_GROUPS`. */
export type PaletteGroup = (typeof PALETTE_GROUPS)[number];
/** Layout entries are not engine widget types; they make a section or a step. */
export declare const LAYOUT_TYPES: readonly ["$section", "$step"];
/** A layout palette type: `$section` or `$step`. */
export type LayoutType = (typeof LAYOUT_TYPES)[number];
/** One draggable palette entry: the type it makes, its label and group, and the node a fresh drop starts as. */
export interface PaletteEntry {
  /** An engine widget type (`text`, `select` …) or a layout type (`$section`, `$step`). */
  readonly type: string;
  /** The entry's name in the palette and the default label of a field it makes. */
  readonly label: string;
  /** The palette group it is listed under. */
  readonly group: PaletteGroup;
  /** One line shown as the entry's title attribute. */
  readonly hint?: string;
  /** Extra node members a fresh field starts with (options, props). */
  readonly seed?: Partial<Omit<FieldNode, "kind" | "name" | "type">>;
}
/** The default palette: the engine widgets a JSON definition can carry with no code. */
export declare const DEFAULT_PALETTE: readonly PaletteEntry[];
/** Whether `type` is a layout entry (`$section` or `$step`) rather than an engine widget type. */
export declare function isLayoutType(type: string): type is LayoutType;
/** Types whose value is picked from `options` (the panel shows the options editor). */
export declare const OPTION_TYPES: ReadonlySet<string>;
/** Types that take several option values (an array default). */
export declare const MULTI_OPTION_TYPES: ReadonlySet<string>;
/** Types whose value is text (length and pattern rules apply). */
export declare const TEXT_TYPES: ReadonlySet<string>;
/** Types whose value is a number (min / max / integer rules apply). */
export declare const NUMBER_TYPES: ReadonlySet<string>;
/** Types whose value is a boolean. */
export declare const BOOLEAN_TYPES: ReadonlySet<string>;
/** Types with a placeholder. */
export declare const PLACEHOLDER_TYPES: ReadonlySet<string>;
/** The palette entry for a type, or a generic one for a type the palette does not list (an imported third-party widget). */
export declare function entryFor(palette: readonly PaletteEntry[], type: string): PaletteEntry;
/** A fresh field node for a palette entry, named `name`. */
export declare function newFieldNode(entry: PaletteEntry, name: string): FieldNode;
//#endregion