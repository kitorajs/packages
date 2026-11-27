import { Sensor } from "../core/types.js";
import { ScriptedDrag, ScriptedDragOptions, ScriptedSensor } from "../core/scripted-sensor.js";
//#region src/react/testing.d.ts
/** Default box size `stackLayout` gives each element, in px. */
export declare const TEST_ITEM_SIZE: {
  readonly width: 200;
  readonly height: 30;
};
/** `stackLayout` options. */
export interface StackLayoutOptions {
  /** `y` stacks rows top to bottom (default), `x` places them left to right. */
  readonly axis?: "x" | "y";
  readonly width?: number;
  readonly height?: number;
}
/**
 * jsdom only: lays every registered element under `root` out in document
 * order. Leaves (no registered element inside) get consecutive boxes along
 * `axis`; an element that contains registered elements (a list, a column) gets
 * the box around them, or an empty slot after the last leaf when it holds none.
 */
export declare function stackLayout(root?: ParentNode, options?: StackLayoutOptions): void;
/** What `createTestDnd` returns. */
export interface TestDnd {
  readonly sensor: ScriptedSensor;
  /** Spread on `DndProvider` (or pass to `useDomDnd`): the scripted sensor only, no auto-scroll, no presentation. */
  readonly providerProps: {
    readonly sensors: readonly Sensor[];
    readonly autoScroll: false;
    readonly presentation: false;
  };
  /** `stackLayout` over the document (or `root`); call it after render, before dragging. */
  layout(root?: ParentNode, options?: StackLayoutOptions): void;
  /** Starts a scripted drag: `.to(id, "after").drop()` resolves with the end event. */
  drag(id: string, options?: ScriptedDragOptions): ScriptedDrag;
}
/** A scripted sensor plus the provider props and layout a jsdom drag test needs; see the file header. */
export declare function createTestDnd(): TestDnd;
//#endregion