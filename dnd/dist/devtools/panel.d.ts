import { CollisionTrace, DevtoolsCorner, InspectableDnd } from "./model.js";
//#region src/devtools/panel.d.ts
/** `<DndDevtools>` props. */
export interface DndDevtoolsProps {
  /** The instance to inspect (any `DomDnd`); default the nearest `DndProvider`'s (pass `kit.useDnd()` for a `createDndKit` provider). */
  readonly dnd?: InspectableDnd | null;
  /** A `traceCollision` wrapper passed as the instance's `collision`: lists every hit with its score. */
  readonly trace?: CollisionTrace;
  /** The screen corner the panel sits in. */
  readonly corner?: DevtoolsCorner;
  /** Outline every registered target; default true. */
  readonly showTargets?: boolean;
  /** Start collapsed to its header; default false. */
  readonly collapsed?: boolean;
}
//#endregion