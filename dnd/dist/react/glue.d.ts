import { DraggableSpec, DroppableSpec } from "../core/types.js";
import { DomDnd, DomDndOptions, ElementSpec } from "../dom/dom-dnd.js";
import { A11y, A11yOptions } from "../dom/a11y.js";
import { Presentation, PresentationOptions } from "../dom/present.js";
//#region src/react/glue.d.ts
/** A `createDomDnd` instance owned by the calling component; null until mounted (and on the server). */
export declare function useDomDnd<TData>(options: DomDndOptions<TData>): DomDnd<TData> | null;
/** What `useDraggableRef` takes: the draggable spec without `getRect`. */
export type DraggableRefSpec<TData> = ElementSpec<DraggableSpec<TData>>;
/** What `useDroppableRef` takes: the droppable spec without `getRect`. */
export type DroppableRefSpec<TData> = ElementSpec<DroppableSpec<TData>>;
/** A callback ref that registers its element as a draggable while mounted. */
export declare function useDraggableRef<TData>(dnd: DomDnd<TData> | null, spec: DraggableRefSpec<TData>): (el: Element | null) => (() => void) | undefined;
/** A callback ref that registers its element as a drop target while mounted. */
export declare function useDroppableRef<TData>(dnd: DomDnd<TData> | null, spec: DroppableRefSpec<TData>): (el: Element | null) => (() => void) | undefined;
/**
 * The presentation layer (preview, shifts, indicators, drop animation) on a
 * `useDomDnd` instance, re-attached only when a field that changes the drawing
 * model changes; `renderPreview` and `previewOffset` are read through a ref so a new closure per
 * render never restarts it. `false` attaches nothing (the app draws the drag
 * itself). Null until mounted.
 */
export declare function usePresentation<TData>(dnd: DomDnd<TData> | null, options?: PresentationOptions<TData> | false): Presentation | null;
/**
 * The accessibility layer (announcements, instructions, handle semantics, focus
 * restore; `attachA11y`) on a `useDomDnd` instance. Attached once per instance
 * and re-attached only when `policy`, `announce` or `restoreFocus` change; the
 * catalog is read at attach (give the provider a new `key` to switch
 * language), `label` and `onAnnounce` through a ref. `false` attaches nothing.
 */
export declare function useA11y<TData>(dnd: DomDnd<TData> | null, options?: A11yOptions | false): A11y | null;
//#endregion