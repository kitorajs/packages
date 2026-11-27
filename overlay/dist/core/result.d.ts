import { DismissReason } from "./vocabulary.js";
//#region src/core/result.d.ts
/** The settled outcome of one entry. Settles exactly once, when the close is decided. */
export type OverlayResult<R> = {
  readonly status: "resolved";
  readonly value: R;
} | {
  readonly status: "dismissed";
  readonly reason: DismissReason;
};
/** Builds the resolved branch. */
export declare function resolvedResult<R>(value: R): OverlayResult<R>;
/** Builds the dismissed branch. */
export declare function dismissedResult<R>(reason: DismissReason): OverlayResult<R>;
/** Narrows to the resolved branch. */
export declare function isResolved<R>(result: OverlayResult<R>): result is {
  readonly status: "resolved";
  readonly value: R;
};
/**
 * The `.value()` sugar as a plain function: the value when resolved, else
 * `undefined`. Callers that need the dismiss reason use the result itself;
 * callers whose `R` itself admits `undefined` should too, since the sugar
 * cannot tell "resolved with undefined" from "dismissed".
 */
export declare function resultValue<R>(result: OverlayResult<R>): R | undefined;
//#endregion