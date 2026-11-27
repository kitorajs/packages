import { PaletteEntry } from "../core/catalog.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/ui/palette.d.ts
/** Class names for each part of the palette. */
export interface PaletteClassNames {
  readonly root?: string;
  readonly search?: string;
  readonly searchInput?: string;
  readonly list?: string;
  readonly group?: string;
  readonly groupTitle?: string;
  readonly entry?: string;
  readonly entryIcon?: string;
  readonly empty?: string;
}
/** What `renderEntry` gets for one entry: the entry and whether it is being dragged. */
export interface PaletteEntryState {
  /** The palette entry to draw. */
  readonly entry: PaletteEntry;
  /** Whether this entry is being dragged. */
  readonly isDragging: boolean;
}
export interface BuilderPaletteProps {
  /** Extra classes on the root element. */
  readonly className?: string;
  /** Classes for each part of the palette. */
  readonly classNames?: PaletteClassNames;
  /** Hide the filter box. */
  readonly hideSearch?: boolean;
  /** The inside of one entry's button (icon and label by default); drag and click stay wired. */
  readonly renderEntry?: (state: PaletteEntryState) => ReactNode;
}
/** The palette, grouped, with a filter box. */
export declare function BuilderPalette({ className, classNames, hideSearch, renderEntry }: BuilderPaletteProps): import("react/jsx-runtime").JSX.Element;
//#endregion