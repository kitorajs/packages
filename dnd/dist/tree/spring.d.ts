import { DndPlugin } from "../core/types.js";
//#region src/tree/spring.d.ts
/** Default dwell before a hovered collapsed node opens, ms (Finder and VS Code use roughly half a second to a second). */
export declare const SPRING_DWELL_MS = 600;
/** Schedules `run` after `ms` and returns its cancel; tests pass a manual one. */
export type SpringTimer = (run: () => void, ms: number) => () => void;
/** `springLoad` options. */
export interface SpringLoadOptions {
  /** Hover time before opening, ms; default {@link SPRING_DWELL_MS}. */
  readonly dwellMs?: number;
  /** True when target `id` is collapsed and has something to show; read when the drag enters it. */
  readonly canExpand: (id: string) => boolean;
  /** Opens target `id`. */
  readonly expand: (id: string) => void;
  readonly timer?: SpringTimer;
}
/** The spring-loading plugin; pass it in `plugins` (engine, `createDomDnd` or `DndProvider`). */
export declare function springLoad<TData>(options: SpringLoadOptions): DndPlugin<TData>;
//#endregion