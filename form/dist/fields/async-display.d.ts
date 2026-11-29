import { LabelSlotProps } from "./field-help.js";
import { ReactNode } from "react";
//#region src/fields/async-display.d.ts
/** Default wait after the last dependency change before loading (ms). */
export declare const ASYNC_DISPLAY_DEBOUNCE_MS = 250;
/** The dependency values a loader receives, keyed by path. */
export type DependentValues = Readonly<Record<string, unknown>>;
/** What a dependent value is doing: nothing to load yet, loading, loaded, or failed. */
export type DependentStatus = "idle" | "loading" | "ready" | "error";
/** What `useDependentValue` returns: `value` is set only when `ready`, `error` (a message) only when `error`. */
export interface DependentValueState<V> {
  /** Where the load stands: idle, loading, ready or error. */
  status: DependentStatus;
  /** The loaded value; set when `ready`, and kept from the last load while a new one is `loading`. */
  value?: V;
  /** The failure message; set only when `error`. */
  error?: string;
}
/**
 * Load a value from the current values at `deps` (see the module comment).
 * `load` is read at call time, so an inline closure does not reload; only a
 * dependency VALUE change does.
 */
export declare function useDependentValue<V>(deps: readonly string[], load: (values: DependentValues, ctx: {
  signal: AbortSignal;
}) => Promise<V>, debounceMs?: number): DependentValueState<V>;
/** Props of `AsyncDisplayField`: which paths to watch, how to load from them, how to show the result. */
export interface AsyncDisplayFieldProps<V> extends LabelSlotProps {
  /** Label shown above the value. */
  label?: ReactNode;
  /** Paths whose values the loader needs; any empty one means nothing is loaded. */
  deps: readonly string[];
  /** Loads the value; `signal` aborts when a dependency changes again or the field unmounts. */
  load: (values: DependentValues, ctx: {
    signal: AbortSignal;
  }) => Promise<V>;
  /** How the loaded value shows. Default: `String(value)`. */
  render?: (value: V) => ReactNode;
  /** Shown while a dependency is empty. Default: nothing. */
  empty?: ReactNode;
  /** Wait after the last dependency change before loading. Default: `ASYNC_DISPLAY_DEBOUNCE_MS`. */
  debounceMs?: number;
  /** Extra classes on the wrapper. */
  className?: string;
}
/** A read-only value loaded from other fields; never part of the form's values (see the module comment). */
export declare function AsyncDisplayField<V>({ label, deps, load, render, empty, debounceMs, className, ...slots }: AsyncDisplayFieldProps<V>): import("react/jsx-runtime").JSX.Element;
//#endregion