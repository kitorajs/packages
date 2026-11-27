import { FocusTarget, Roving, RovingOptions } from "./dom.js";
//#region src/roving/react.d.ts
/** What `useRoving` returns: the container ref and the live binding. */
export interface UseRovingResult<T extends FocusTarget> {
  /** Put on the container (the list, grid or listbox). */
  readonly ref: (element: T | null) => void;
  /** The live binding once the container mounted; `null` before (and on the server). */
  readonly roving: Roving | null;
}
/** Binds roving focus to a container element (K61–K68, K74). */
export declare function useRoving<T extends FocusTarget = HTMLElement>(options?: RovingOptions): UseRovingResult<T>;
//#endregion