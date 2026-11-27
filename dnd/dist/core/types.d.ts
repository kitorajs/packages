import { Axis, Direction, DragPhase, DropOperation, DropPosition, EndReason, PointerKind, SortStrategy, TargetKind } from "./vocabulary.js";
import { Point, Rect } from "./geometry.js";
import { ActivationConstraint, ActivationMap } from "./activation.js";
import { Collision, CollisionDetector } from "./collision.js";
import { Modifier } from "./modifiers.js";
import { MoveOp } from "./moves.js";
import { VirtualPin, VirtualPosition } from "./virtual.js";
//#region src/core/types.d.ts
/** Modifier keys held during a drag; they pick the drop operation (D60). */
export interface KeyModifiers {
  readonly alt: boolean;
  readonly ctrl: boolean;
  readonly meta: boolean;
  readonly shift: boolean;
}
/** No keys held. */
export declare const NO_KEYS: KeyModifiers;
/** A draggable as registered by a binding. `TData` is the app's payload (D32). */
export interface DraggableSpec<TData> {
  /** Unique across the engine; for a sortable item it is also the id of its item target. */
  readonly id: string;
  /** The list it lives in, for `MoveOp.from`. */
  readonly container: string;
  /** Its index in that list at registration; refreshed by re-registering. */
  readonly index: number;
  readonly data: TData;
  /** Matched against a target's `accepts` (D50: independent lists by type). */
  readonly type?: string;
  /** A disabled source refuses presses (D29). */
  readonly disabled?: boolean;
  /** Its box, read once at activation; absent = the drag is a point (collision uses the pointer). */
  readonly getRect?: () => Rect | null;
  /** Run after the engine-wide modifiers, for this source only. */
  readonly modifiers?: readonly Modifier[];
  /**
   * Operations this source allows (D39); absent = any. A palette entry lists
   * only `copy`, so every drop of it copies whatever keys are held; a target
   * whose own `operations` share none with it refuses the drag.
   */
  readonly operations?: readonly DropOperation[];
}
/** The drag's source as every callback sees it. */
export interface DragSource<TData> {
  readonly id: string;
  /** `id` alone, or the multi-select batch (D96) with `id` first. */
  readonly ids: readonly string[];
  readonly container: string;
  readonly index: number;
  readonly data: TData;
  readonly type: string | undefined;
  readonly kind: PointerKind;
  /**
   * The modifier keys held at the press (`PressInput.keys`, else none). Lets
   * `onBeforeDragStart` veto a Shift / Cmd / Ctrl press that belongs to range
   * selection without the host listening on the document for the same event.
   */
  readonly keys: KeyModifiers;
}
/** Fields every drop target has. */
interface DroppableBase<TData> {
  readonly id: string;
  /** The enclosing target, for nesting (D58): the innermost hit wins unless `resolveTarget` says otherwise. */
  readonly parent?: string;
  /** Its box, read at activation and on `remeasure()`; null = not on screen, never hit. */
  readonly getRect: () => Rect | null;
  /** Source types this target takes; absent = any type (D56). */
  readonly accepts?: readonly string[];
  /** Predicate on top of `accepts` (D56); false hides the target from collision for this drag. */
  readonly accept?: (source: DragSource<TData>) => boolean;
  /**
   * The last word at drop time, possibly async (D57): a permission check, a
   * quota. While it is pending the phase is `dropping`; false ends the drag
   * with reason `invalid` and the source goes home.
   */
  readonly acceptDrop?: (source: DragSource<TData>, op: MoveOp) => boolean | PromiseLike<boolean>;
  /** Keep this target while the pointer crosses gaps that hit nothing (D59). */
  readonly sticky?: boolean;
  /** Operations it allows; a held key asking for another falls back to the first listed (D60). */
  readonly operations?: readonly DropOperation[];
  readonly disabled?: boolean;
}
/** A sortable item as a target: its box splits into before / after (and `inside` with a band). */
export interface ItemDroppableSpec<TData> extends DroppableBase<TData> {
  readonly kind: Extract<TargetKind, "item">;
  /** The list it belongs to; becomes `MoveOp.to.container`. */
  readonly container: string;
  /** The list's axis; default `y`. */
  readonly axis?: Axis;
  readonly direction?: Direction;
  /** See `PositionOptions.insideBand`; > 0 enables combine / reparent drops (D44). */
  readonly insideBand?: number;
  /** `swap` makes drops on this item exchange places (D36). */
  readonly strategy?: SortStrategy;
}
/** A list, column or zone as a target: a drop lands at its end. */
export interface ContainerDroppableSpec<TData> extends DroppableBase<TData> {
  readonly kind: Extract<TargetKind, "container">;
}
/** A drop target as registered by a binding: an item of a sortable list, or a container. */
export type DroppableSpec<TData> = ItemDroppableSpec<TData> | ContainerDroppableSpec<TData>;
/** The target the drag is over. */
export interface OverState {
  /** The target's id. */
  readonly id: string;
  /** Whether the target is an item or a container. */
  readonly kind: TargetKind;
  /** Where the drop lands relative to the target: before, after or inside it. */
  readonly position: DropPosition;
  /** The target's box, measured during this drag. */
  readonly rect: Rect;
}
/**
 * A snapshot of the drag, replaced (never mutated) on every change, so
 * `getState()` is safe for `useSyncExternalStore`.
 */
export interface DragState<TData> {
  /** Where the drag is: idle, pending, dragging or dropping. */
  readonly phase: DragPhase;
  /** What is being dragged; null when idle. */
  readonly source: DragSource<TData> | null;
  /** Where the press started. */
  readonly origin: Point | null;
  /** The pointer's current position; null when idle. */
  readonly pointer: Point | null;
  /** The offset after modifiers: what the preview shows. */
  readonly transform: Point;
  /** The target under the drag; null when over nothing. */
  readonly over: OverState | null;
  /** What a drop would do now: move, copy or link, from the held modifier keys. */
  readonly operation: DropOperation;
  /** The op a drop would produce right now (D93: what an optimistic preview renders); null when over nothing. */
  readonly projection: MoveOp | null;
}
/** How a drag ended. */
export interface DragEndEvent<TData> {
  readonly source: DragSource<TData>;
  readonly reason: EndReason;
  /** The drop, only for reason `drop` and only when it changes something (a self-drop is null). */
  readonly op: MoveOp | null;
  /** False when `onMove` threw or rejected (D94); the app's optimistic layer rolls back. */
  readonly committed: boolean;
  readonly error?: unknown;
}
/** Observes every drag (D64). Every callback is optional. */
export interface DndMonitor<TData> {
  /** Pressed; activation not met yet. */
  onDragPending?(state: DragState<TData>): void;
  /** The press never became a drag (a click, a scroll, a veto). */
  onDragAbort?(source: DragSource<TData>): void;
  /** Called when a press becomes a drag, with the state at activation. */
  onDragStart?(state: DragState<TData>): void;
  /** Called on every move of an active drag, with the new state. */
  onDragMove?(state: DragState<TData>): void;
  /** The target or the position changed. */
  onDragOver?(state: DragState<TData>): void;
  /** Called when a drag ends for any reason, with how it ended and the drop's op. */
  onDragEnd?(event: DragEndEvent<TData>): void;
}
/** What a sensor's `press` takes. */
export interface PressInput {
  /** A registered draggable id. */
  readonly id: string;
  /** Multi-select batch (D96); default `[id]`. */
  readonly ids?: readonly string[];
  readonly pointer: Point;
  readonly kind: PointerKind;
  readonly keys?: KeyModifiers;
}
/** The engine as a sensor drives it. Every method is safe to call in any phase; out-of-phase calls are ignored. */
export interface SensorContext<TData> {
  /**
   * Unique to this engine. A page can hold several engines whose ids overlap
   * (two lists that both have an "Item 1"); a DOM binding tags the elements it
   * registers with it, so a sensor that listens on the whole document presses
   * only its own engine's items.
   */
  readonly engineId: string;
  /** Starts a press (phase `pending`, or `dragging` at once for an immediate constraint). False = refused: busy, unknown or disabled source. */
  press(input: PressInput): boolean;
  move(pointer: Point, keys?: KeyModifiers): void;
  /** Keys changed without movement (Alt pressed mid-drag). */
  setKeys(keys: KeyModifiers): void;
  /** Re-checks a delay constraint with the pointer still: call it at the deadline. */
  tick(): void;
  /** Pointer up: drops, or aborts a press that never activated (resolves null). */
  release(): Promise<DragEndEvent<TData> | null>;
  /** Ends the drag without a drop; a pending press is aborted. */
  cancel(reason: Extract<EndReason, "escape" | "pointer-lost" | "programmatic">): void;
  getState(): DragState<TData>;
  /** The constraint for a pointer kind, so a sensor knows whether to schedule `tick`. */
  activationFor(kind: PointerKind): ActivationConstraint;
  /**
   * A point that lands on `targetId` at `position` (centre when omitted), from
   * the target's current rect and split; null when it is not measurable. What
   * keyboard and scripted sensors steer by.
   */
  pointFor(targetId: string, position?: DropPosition): Point | null;
  /**
   * Re-reads every target rect (and the source's) mid-drag. A keyboard sensor
   * that scrolls its next stop into view (D70) calls it before `pointFor`, so
   * the point it steers to is in the scrolled layout, not the one measured at
   * pickup. Ignored outside `dragging`.
   */
  remeasure(): void;
  /**
   * Whether target `targetId` takes the drag in progress: registered (or a
   * virtual stand-in), not disabled, sharing an operation with the source, and
   * passing its `accepts` and `accept` rules (D56, D39). What a keyboard sensor
   * asks before making a target a stop, so an arrow never lands on a target
   * that refuses the held item (a list's own group, a typed column). True
   * outside a drag (there is nothing to refuse yet); false for an unknown id.
   */
  accepts(targetId: string): boolean;
  /** Where item `id` sits in a registered virtual list (D46), mounted or not; null when it is in none. */
  virtualAt(id: string): VirtualPosition | null;
  /** The id at `index` of virtual list `container`, mounted or not (no scrolling); undefined past either end. */
  virtualIdAt(container: string, index: number): string | undefined;
  /**
   * Makes the item at `index` of virtual list `container` steerable (D46):
   * scrolls the list there and, while it is not mounted, stands in a target
   * with the list's index geometry (`VirtualPin.rectAt`) so `pointFor` and
   * collision find it at once. Returns its id; null past either end or for an
   * unknown list.
   */
  revealVirtual(container: string, index: number): string | null;
}
/** An input source (D12): pointer, keyboard, scripted, or an app's own. Returns its detach. */
export interface Sensor {
  attach(context: SensorContext<unknown>): () => void;
}
/** A collision candidate with its nesting depth, for `resolveTarget`. */
export interface TargetCandidate extends Collision {
  /** 0 for a root target, +1 per `parent` hop. */
  readonly depth: number;
}
/** What a plugin gets (D125). */
export interface PluginApi<TData> {
  getState(): DragState<TData>;
  subscribe(listener: () => void): () => void;
  monitor(monitor: DndMonitor<TData>): () => void;
  cancel(): void;
}
/** Lifecycle extension (D125): devtools, analytics, haptics. `setup` returns its teardown. */
export interface DndPlugin<TData = unknown> {
  readonly name: string;
  setup(api: PluginApi<TData>): () => void;
}
/** `createDndEngine` options. Everything is optional; the defaults are the spec's. */
export interface EngineOptions<TData> {
  readonly sensors?: readonly Sensor[];
  /** Lifecycle plugins (devtools, analytics, haptics), set up with the engine. */
  readonly plugins?: readonly DndPlugin<TData>[];
  /** Default `pointerWithin` (D51). */
  readonly collision?: CollisionDetector;
  /** Engine-wide modifiers, before each source's own (D85). */
  readonly modifiers?: readonly Modifier[];
  /** Per-kind overrides of `DEFAULT_ACTIVATION` (D10). */
  readonly activation?: Partial<ActivationMap>;
  /** Veto or prepare at activation (D63); false aborts the drag. */
  readonly onBeforeDragStart?: (source: DragSource<TData>) => boolean | void;
  /**
   * The commit (D92, D94). The engine never reorders anything itself. A
   * returned promise keeps the phase at `dropping` until it settles; a
   * rejection ends the drag with `committed: false`.
   */
  readonly onMove?: (op: MoveOp, source: DragSource<TData>) => void | PromiseLike<void>;
  /** Picks the target among the hits (D58); default: the best hit, then its deepest hit descendant. Null = over nothing. */
  readonly resolveTarget?: (candidates: readonly TargetCandidate[]) => string | null;
  /** Keys → operation (D60); default `operationForKeys`. */
  readonly operationFor?: (keys: KeyModifiers) => DropOperation;
  /** Clock for delay activation; default `Date.now`. */
  readonly now?: () => number;
  /**
   * The multi-select batch a press on `id` drags (D96), asked once per press
   * so every sensor (pointer, keyboard, an app's own) drags the same batch
   * without knowing about selection. Return `[id]` (or anything without `id`
   * other ids) for a single drag; a `PressInput.ids` a sensor passes wins.
   * Absent = always `[id]`.
   */
  readonly selection?: (id: string) => readonly string[];
  /**
   * Rewrites the op a drop would produce, on every move (a shape whose drop
   * is not "before / after the hit item": a tree reparents by the horizontal
   * offset, D42). What it returns is `DragState.projection`, what `acceptDrop`
   * and `onMove` get, and what the self-drop check reads; null refuses the
   * drop here (it ends as `invalid` and the source goes home). Absent = the
   * hit item's op unchanged.
   */
  readonly project?: (op: MoveOp, input: ProjectInput<TData>) => MoveOp | null;
}
/** What `EngineOptions.project` sees besides the op. */
export interface ProjectInput<TData> {
  readonly source: DragSource<TData>;
  readonly over: OverState;
  readonly pointer: Point;
  /** Where the press started; `pointer - origin` is the drag's raw offset. */
  readonly origin: Point;
}
/** The engine. Framework-free; the dom and react layers wrap it. */
export interface DndEngine<TData> extends PluginApi<TData> {
  /** Adds or replaces (same id) a source; returns its unregister. Unregistering the active source cancels with `source-removed` (D97). */
  registerDraggable(spec: DraggableSpec<TData>): () => void;
  /** Adds or replaces (same id) a target; mid-drag it is measured and joins collision at once (D151). */
  registerDroppable(spec: DroppableSpec<TData>): () => void;
  /** Re-reads every target rect and the source rect (after a scroll or a layout change). */
  remeasure(): void;
  /**
   * Registers a virtualized list (D46, `VirtualPin`): its drag sources are
   * pinned while they are dragged, and its unmounted items can be steered to
   * by index. One per container id; returns the unregister.
   */
  registerVirtual(pin: VirtualPin): () => void;
  /** The context sensors get, for drivers that are not `Sensor`s (tests, the dom layer). */
  readonly context: SensorContext<TData>;
  /** Cancels any drag, detaches sensors, tears plugins down. */
  destroy(): void;
}
//#endregion
export {};