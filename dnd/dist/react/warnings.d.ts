//#region src/react/warnings.d.ts
/** The setup mistakes the React layer detects; each is a stable code a listener can switch on. */
export declare const DND_WARNING_CODES: readonly ["missing-provider", "duplicate-id", "ref-not-attached", "drop-without-commit"];
/** A dev warning code: one of `DND_WARNING_CODES`. */
export type DndWarningCode = (typeof DND_WARNING_CODES)[number];
/** One warning, as a listener receives it. */
export interface DndWarning {
  readonly code: DndWarningCode;
  readonly message: string;
}
/** Prefix of every console line, so a grep or a test can find the kit's warnings. */
export declare const DND_WARNING_PREFIX = "[dnd]";
/**
 * Receives every dev warning instead of the console (the one typed hatch).
 * Returns the unsubscribe; the console is used again once no listener is left.
 */
export declare function onDndWarning(listener: (warning: DndWarning) => void): () => void;
/** Forgets which warnings were already reported, so a test can expect the same one again. */
export declare function resetDndWarnings(): void;
/** Reports `code` once per `key` (an id, a container) in development. */
export declare function warnDnd(code: DndWarningCode, message: string, key?: string): void;
//#endregion