import { KeepPolicy, KeyboardMode, KeyboardModePhase, ResizeEdge, TextDirection, TileMode, WindowModality, WindowState, WindowTier } from "./vocabulary.js";
import { Insets, Point, Rect, Size } from "./geometry.js";
import { AspectLock, SizeLimits } from "./constraints.js";
import { SnapOptions, SnapTarget } from "./snap.js";
import { StateCore, WindowCapabilities } from "./states.js";
import { Layout } from "./persist.js";
//#region src/core/manager.d.ts
/** A new window's size when the host names none. */
export declare const DEFAULT_WINDOW_SIZE: Size;
/** Construction options. Only `bounds` is required: everything else has a documented default. */
export interface WindowManagerOptions {
  /** The desktop's box (the dom layer measures it; a test passes numbers). */
  readonly bounds: Rect;
  /** Reserved space (taskbar, dock); maximise and snap fill what is left (W48). Default none. */
  readonly insets?: Insets;
  /**
   * How much of a window must stay inside the work area; `title` is the OS behaviour.
   * @default "title"
   */
  readonly keep?: KeepPolicy;
  readonly titleHeight?: number;
  readonly minVisible?: number;
  readonly snap?: Partial<SnapOptions>;
  readonly defaultSize?: Size;
  readonly cascadeStep?: number;
  /** Grid step for moves and resizes, 0 = none (W11). */
  readonly grid?: number;
  /**
   * z-index of the bottom window; the dom layer puts the desktop in the overlay kit's `window` band.
   * @default 0
   */
  readonly zBase?: number;
  /** Id factory; default `win-1`, `win-2`, … per manager. */
  readonly createId?: () => string;
  /**
   * Reading direction (W108): `rtl` cascades from the top-right.
   * @default "ltr"
   */
  readonly direction?: TextDirection;
}
/** What `open` takes. Only `title` and `data` are required. */
export interface WindowSpec<TData> {
  /** A fixed id; default from `createId`. Opening an id that is already open focuses it. */
  readonly id?: string;
  /** Single-instance key (W134): opening a key that is open focuses that window instead. */
  readonly key?: string | null;
  readonly title: string;
  /** Missing size → `defaultSize`; missing position → the next cascade slot, or centred on the owner. */
  readonly rect?: Partial<Rect>;
  readonly minSize?: Size;
  readonly maxSize?: Size | null;
  readonly aspect?: AspectLock | null;
  readonly tier?: WindowTier;
  /** The owner (W60): this window paints above it and closes and minimises with it. */
  readonly owner?: string | null;
  readonly capabilities?: Partial<WindowCapabilities>;
  /**
   * Whether the window is kept in saved layouts (W85); false leaves it out.
   * @default true
   */
  readonly persist?: boolean;
  /**
   * Start state; `snapped` needs `zone`.
   * @default "normal"
   */
  readonly state?: WindowState;
  readonly zone?: string | null;
  /**
   * Whether the window is focused (and raised) on open.
   * @default true
   */
  readonly focus?: boolean;
  /**
   * W58, W59: `app` blocks the desktop, `owner` blocks the owner (window-modal; needs `owner`, else `app`). A modal window is not minimizable unless `capabilities` says so.
   * @default "none"
   */
  readonly modal?: WindowModality;
  readonly data: TData;
}
/** Vetoes (W17, W25). `beforeClose` may be async (an "unsaved changes" confirm); `beforeState` is sync, since gestures commit synchronously. */
export interface WindowGuard {
  beforeClose?(): boolean | Promise<boolean>;
  beforeState?(to: WindowState, from: WindowState): boolean;
}
/** Flags orthogonal to the state (W24, W26, W80). */
export interface WindowFlags {
  readonly collapsed: boolean;
  readonly hidden: boolean;
  readonly attention: boolean;
}
/** One window as the outside world sees it: an immutable snapshot. */
export interface WindowSnapshot<TData> extends WindowFlags, StateCore {
  readonly id: string;
  readonly key: string | null;
  readonly title: string;
  /** The normal rect (invariant 1). */
  readonly rect: Rect;
  /** What is shown now: null while minimised or hidden. */
  readonly frame: Rect | null;
  readonly zone: string | null;
  readonly tier: WindowTier;
  readonly owner: string | null;
  readonly limits: SizeLimits;
  readonly aspect: AspectLock | null;
  readonly capabilities: WindowCapabilities;
  readonly persist: boolean;
  readonly focused: boolean;
  /** Bounded z-index (W64), null when not painted. */
  readonly z: number | null;
  readonly modal: WindowModality;
  /** The window blocking this one (invariant 6), or null. A binding makes a blocked window inert. */
  readonly blockedBy: string | null;
  readonly data: TData;
}
/** A keyboard move or size mode in progress (W88, W89): arrows step it, Enter commits, Escape restores the start. */
export interface KeyboardModeState {
  /** Id of the window being moved or sized. */
  readonly id: string;
  /** Which gesture is running: `move` or `size`. */
  readonly kind: KeyboardMode;
}
/** The whole desktop. `windows` in open order; `order` = paint order bottom first; `mru` most recent first. */
export interface DesktopSnapshot<TData> {
  readonly windows: readonly WindowSnapshot<TData>[];
  readonly order: readonly string[];
  readonly mru: readonly string[];
  readonly focused: string | null;
  readonly bounds: Rect;
  readonly workArea: Rect;
  readonly mode: KeyboardModeState | null;
}
/** Lifecycle events (W132). */
export type WindowEvent = {
  readonly type: "open" | "close" | "rect" | "flags";
  readonly id: string;
} | {
  readonly type: "focus";
  readonly id: string | null;
} | {
  readonly type: "state";
  readonly id: string;
  readonly from: WindowState;
  readonly to: WindowState;
} | {
  readonly type: "order";
  readonly id: null;
} | {
  readonly type: "mode";
  readonly id: string;
  readonly kind: KeyboardMode;
  readonly phase: KeyboardModePhase;
};
/** A move preview (W37): nothing is committed until `commit` (invariant 3). */
export interface MovePreview {
  /** Where the window is drawn while dragging (its normal size, constrained). */
  readonly rect: Rect;
  /** What a release does: snap into a zone, maximise, or (null) drop here. */
  readonly target: SnapTarget | null;
  /** The ghost to draw for the target. */
  readonly targetRect: Rect | null;
}
/** Per-update options of a move. */
export interface MoveUpdateOptions {
  /**
   * Whether the move snaps; false suppresses snapping (a modifier held, W42).
   * @default true
   */
  readonly snap?: boolean;
  /**
   * Whether magnetic edges apply; false suppresses them.
   * @default true
   */
  readonly magnet?: boolean;
  /** Extra maths on the pointer delta, e.g. the dnd kit's modifier pipeline. */
  readonly transform?: (delta: Point) => Point;
}
/** A move in progress (W1, W23, W29–W44 through the dom layer; W139 for tests). */
export interface MoveGesture {
  readonly id: string;
  update(pointer: Point, options?: MoveUpdateOptions): MovePreview;
  /** Applies the last preview. False when nothing moved or a guard vetoed. */
  commit(): boolean;
  cancel(): void;
}
/** A resize in progress (W6). */
export interface ResizeGesture {
  readonly id: string;
  readonly edge: ResizeEdge;
  /** `fromCenter`: Option/Alt held (W10). */
  update(pointer: Point, options?: {
    readonly fromCenter?: boolean;
  }): Rect;
  commit(): boolean;
  cancel(): void;
}
/** What `applyLayout` did: windows it matched, and saved ids it found no open window for. */
export interface ApplyLayoutResult {
  readonly applied: readonly string[];
  readonly dropped: readonly string[];
}
/** The manager. */
export interface WindowManager<TData> {
  open(spec: WindowSpec<TData>): string;
  /**
   * Asks every guard of the window and its owned windows; resolves false on a veto or an unknown id (W25, W60).
   * `force` skips the guards and closes synchronously: for a binding whose content is already gone
   * (a React `<Window>` unmounted), where a veto would leave a window with nothing in it.
   */
  close(id: string, options?: {
    readonly force?: boolean;
  }): Promise<boolean>;
  addGuard(id: string, guard: WindowGuard): () => void;
  get(id: string): WindowSnapshot<TData> | null;
  getSnapshot(): DesktopSnapshot<TData>;
  subscribe(listener: () => void): () => void;
  onEvent(listener: (event: WindowEvent) => void): () => void;
  /** Focus, raising by default (W54); `{ raise: false }` = macOS Cmd-click (W55). Restores a minimised window. */
  focus(id: string, options?: {
    readonly raise?: boolean;
  }): boolean;
  minimize(id: string): boolean;
  maximize(id: string): boolean;
  fullscreen(id: string): boolean;
  snap(id: string, zone: string): boolean;
  restore(id: string): boolean;
  toggleMaximize(id: string): boolean;
  setRect(id: string, rect: Rect): boolean;
  /** Keyboard move maths (W88): shifts the shown frame, constrained; a snapped window becomes normal there. */
  moveBy(id: string, delta: Point): boolean;
  /** Keyboard size maths (W89). */
  resizeBy(id: string, edge: ResizeEdge, delta: Point): boolean;
  setFlags(id: string, flags: Partial<WindowFlags>): boolean;
  setTier(id: string, tier: WindowTier): boolean;
  setTitle(id: string, title: string): boolean;
  /** New desktop box or insets: every window is re-fitted (W47). */
  setBounds(bounds: Rect, insets?: Insets): void;
  workArea(): Rect;
  frameOf(id: string): Rect | null;
  zIndex(id: string): number | null;
  cascade(): void;
  tile(mode: TileMode): void;
  /** Minimises every shown window; called again, restores that set (W77). */
  showDesktop(): void;
  /** The window `direction` steps from `from` (default the focused one) in MRU order, hidden ones skipped (W73). */
  cycleTarget(direction: 1 | -1, from?: string | null): string | null;
  /** Starts a keyboard move or size mode on `id` (W88, W89), committing one already running; false when the window cannot. Focuses it. */
  startMode(id: string, kind: KeyboardMode): boolean;
  /** One arrow step of the running mode: moves, or resizes from the bottom-right corner. False when no mode runs. */
  stepMode(delta: Point): boolean;
  /** Ends the running mode: `commit` keeps the result, otherwise the window goes back to its start rect and state. */
  endMode(commit: boolean): boolean;
  beginMove(id: string, pointer: Point): MoveGesture | null;
  beginResize(id: string, edge: ResizeEdge, pointer: Point): ResizeGesture | null;
  serialize(): Layout;
  applyLayout(layout: Layout): ApplyLayoutResult;
}
/** Every `WindowSnapshot` field but `frame`; the manager test pins this list to the snapshot's keys, so a new field cannot be forgotten. */
export declare const SNAPSHOT_VALUE_FIELDS: readonly ["id", "key", "title", "rect", "state", "restoreStack", "zone", "tier", "owner", "collapsed", "hidden", "attention", "limits", "aspect", "capabilities", "persist", "focused", "z", "modal", "blockedBy", "data"];
/** Creates one manager for one desktop. */
export declare function createWindowManager<TData>(options: WindowManagerOptions): WindowManager<TData>;
//#endregion