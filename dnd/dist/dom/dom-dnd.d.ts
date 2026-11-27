import { Rect } from "../core/geometry.js";
import { DndEngine, DraggableSpec, DroppableSpec, EngineOptions, Sensor } from "../core/types.js";
import { AutoScrollOptions } from "./autoscroll.js";
import { FrameScheduler } from "./pointer-sensor.js";
//#region src/dom/dom-dnd.d.ts
/** A spec without `getRect`: the dom layer supplies it from the element. Distributes over the droppable union. */
export type ElementSpec<T> = T extends unknown ? Omit<T, "getRect"> : never;
/** `createDomDnd` options: every engine option plus the DOM ones. */
export interface DomDndOptions<TData> extends Omit<EngineOptions<TData>, "sensors"> {
  /** Default `[pointerSensor(), keyboardSensor()]`. */
  readonly sensors?: readonly Sensor[];
  /** Auto-scroll tuning, or false to turn it off. */
  readonly autoScroll?: Partial<AutoScrollOptions> | false;
  /** Lazy measurement of far-away targets (D101); default true. */
  readonly lazyMeasure?: boolean;
  /** The per-frame loop's scheduler; default `requestAnimationFrame`. Tests inject a manual one. */
  readonly schedule?: FrameScheduler;
  /** The frame clock for auto-scroll; default `performance.now`. */
  readonly frameNow?: () => number;
}
/** The engine plus its DOM wiring. */
export interface DomDnd<TData> {
  readonly engine: DndEngine<TData>;
  /** Registers `el` as a draggable; returns the unregister (which also clears the marker). */
  draggable(el: Element, spec: ElementSpec<DraggableSpec<TData>>): () => void;
  /** Registers `el` as a drop target; returns the unregister. */
  droppable(el: Element, spec: ElementSpec<DroppableSpec<TData>>): () => void;
  /** The current source's scale at pickup (D87); 1 when idle. Divide the drag transform by it to draw in the source's own pixels. */
  sourceScale(): number;
  /** The element registered for draggable `id`, for the presentation layer (preview, placeholder, focus). */
  elementOf(id: string): Element | undefined;
  /** The element and spec registered for target `id`, for drop indicators. */
  targetOf(id: string): {
    readonly el: Element;
    readonly spec: DroppableSpec<TData>;
  } | undefined;
  /** The draggables registered in `container`, by their registered index: the list a sortable shift animates (D71). */
  itemsIn(container: string): readonly {
    readonly id: string;
    readonly el: Element;
  }[];
  /** Every registered drop target with its element, in registration order: what the devtools overlay outlines (D123). */
  droppables(): readonly {
    readonly id: string;
    readonly el: Element;
    readonly spec: DroppableSpec<TData>;
  }[];
  /** Every registered draggable id with its element and list, in registration order (devtools, D123; the Move menu's home list, D109). */
  draggables(): readonly {
    readonly id: string;
    readonly el: Element;
    readonly container: string;
  }[];
  /**
   * Runs `decorate` for every draggable registered now and later, and its
   * returned cleanup when that element unregisters (or when the returned
   * function is called). How the a11y layer puts instructions and handle
   * semantics on items at registration, before anyone can focus them (D107, D113).
   */
  onDraggable(decorate: (id: string, el: Element) => (() => void) | void): () => void;
  /** `el`'s rect for the current drag: measured once, scroll-corrected; null when lazily skipped or idle. */
  rectOf(el: Element): Rect | null;
  /** Layout reads (getBoundingClientRect) the current drag made; proves lazy measurement (D101). */
  measureReads(): number;
  /** Cancels any drag, detaches sensors and observers, clears every marker. */
  destroy(): void;
}
/** touch-action for a draggable (D139): with a long-press, the page still pans until the drag starts; an immediate touch drag takes the gesture. */
export declare function touchActionFor(touchActivation: "delay" | "distance"): "manipulation" | "none";
/** The engine wired to the DOM; see the file header. */
export declare function createDomDnd<TData>(options?: DomDndOptions<TData>): DomDnd<TData>;
//#endregion