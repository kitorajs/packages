//#region src/react/controllable.d.ts
/** Options for `useControllableState`: the controlled value, the uncontrolled first value, and the change callback. */
export interface ControllableOptions<T> {
  /** The controlled value; `undefined` means uncontrolled. */
  readonly value: T | undefined;
  /** The first value when uncontrolled. */
  readonly defaultValue: T | (() => T);
  /** Called with the new value on every change, controlled or not. */
  readonly onChange?: ((next: T) => void) | undefined;
}
/**
 * `[value, setValue]` that follows `value` when it is defined and keeps local state otherwise.
 * `setValue` takes a value or an updater; it calls `onChange` either way and updates local state
 * only when uncontrolled, so a controlled parent that ignores the change keeps the old value.
 */
export declare function useControllableState<T>({ value, defaultValue, onChange }: ControllableOptions<T>): readonly [T, (next: T | ((prev: T) => T)) => void];
//#endregion