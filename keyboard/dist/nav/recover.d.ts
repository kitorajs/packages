//#region src/nav/recover.d.ts
/** `recoverFocus` options. */
export interface RecoverFocusOptions {
  /** Default the global `document`. */
  readonly document?: Document;
  /** The subtree watched for removals (default `body`). */
  readonly root?: Element;
  /** Told where focus went, e.g. for a live-region announcement. */
  readonly onRecover?: (detail: {
    readonly removed: Element;
    readonly focused: Element;
  }) => void;
}
/** A running recovery watcher. */
export interface FocusRecovery {
  detach(): void;
}
/** One level of the focused element's ancestry: the ancestor and the index of the path's child among its children. */
export interface RecoveryLevel {
  readonly ancestor: Element;
  readonly index: number;
}
/**
 * Where focus goes once a child of `level.ancestor` was removed: the sibling at the
 * removed child's index, then later siblings, then earlier ones (pure over the
 * DOM, exported for tests). Returns the element focused, or `null`.
 */
export declare function recoverWithin(level: RecoveryLevel): Element | null;
/** Starts the watcher; see the file header. */
export declare function recoverFocus(options?: RecoverFocusOptions): FocusRecovery;
//#endregion