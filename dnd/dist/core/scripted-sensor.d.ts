import { DropPosition } from "./vocabulary.js";
import { Point } from "./geometry.js";
import { DragEndEvent, KeyModifiers, Sensor } from "./types.js";
//#region src/core/scripted-sensor.d.ts
/** Options for one scripted drag. */
export interface ScriptedDragOptions {
  /** Multi-select batch (D96). */
  readonly ids?: readonly string[];
  /** Where the press starts; default the source's own target centre, else the origin. */
  readonly from?: Point;
  readonly keys?: KeyModifiers;
}
/** A drag in progress; every step returns the same handle so steps chain. */
export interface ScriptedDrag {
  /** Moves onto `targetId` at `position` (centre when omitted). Throws when the target has no rect. */
  to(targetId: string, position?: DropPosition): ScriptedDrag;
  moveTo(point: Point): ScriptedDrag;
  moveBy(dx: number, dy: number): ScriptedDrag;
  /** Holds modifier keys from now on (Alt = copy, D60). */
  keys(keys: KeyModifiers): ScriptedDrag;
  /** Re-checks a delay activation (for a scripted drag configured with one). */
  tick(): ScriptedDrag;
  /** Releases; resolves with the end event, or null when the press never activated. */
  drop(): Promise<DragEndEvent<unknown> | null>;
  /** Escape. */
  cancel(): void;
}
/** A `Sensor` with a `drag(id)` entry point. */
export interface ScriptedSensor extends Sensor {
  /** Presses `id`. Throws when the sensor is not attached to an engine or the engine refused the press. */
  drag(id: string, options?: ScriptedDragOptions): ScriptedDrag;
}
/** Thrown when a script asks for something the engine cannot do; a test failing loudly beats a drag silently not happening. */
export declare class ScriptedDragError extends Error {
  readonly name = "ScriptedDragError";
}
/** A new scripted sensor; pass it in `sensors` (or attach it to `engine.context`). */
export declare function scriptedSensor(): ScriptedSensor;
//#endregion