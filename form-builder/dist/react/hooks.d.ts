import { PaletteEntry, PaletteGroup } from "../core/catalog.js";
import { BuilderStorage } from "../core/adapters.js";
import "../core/index.js";
import { FormBuilderApi } from "./context.js";
//#region src/react/hooks.d.ts
/** Click-to-add: adds a palette entry where `clickPlacement` puts it (after or into the selection). */
export declare function useAddEntry(): (entryType: string) => void;
/** One palette group with the entries the filter leaves in it. */
export interface PaletteGroupView {
  readonly group: PaletteGroup;
  readonly entries: readonly PaletteEntry[];
}
/** The palette's filter state: the query, its setter, and the groups that still have entries. */
export declare function usePaletteSearch(): {
  readonly query: string;
  readonly setQuery: (q: string) => void;
  readonly groups: readonly PaletteGroupView[];
  readonly empty: boolean;
};
/** The toolbar's numbers: field and problem counts, undo / redo availability. */
export declare function useBuilderStatus(): {
  readonly fieldCount: number;
  readonly problemCount: number;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
};
/** Where a save / load stands. */
export type StorageStatus = {
  readonly state: "idle";
} | {
  readonly state: "busy";
  readonly op: "save" | "load";
} | {
  readonly state: "done";
  readonly op: "save" | "load";
  readonly at: Date;
} | {
  readonly state: "empty";
} | {
  readonly state: "error";
  readonly message: string;
};
/**
 * Save and load the builder's document through a `BuilderStorage` adapter,
 * encoded with the builder's codec. Load goes through the codec's check and is
 * one undo step. Pass the builder from `useFormBuilder` (or `useBuilder()`
 * inside a provider).
 */
export declare function useBuilderStorage(storage: BuilderStorage, builder: FormBuilderApi): {
  readonly save: () => Promise<void>;
  readonly load: () => Promise<void>;
  readonly status: StorageStatus;
};
//#endregion