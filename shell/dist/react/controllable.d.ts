//#region src/react/controllable.d.ts
/** The controlled value, the uncontrolled start value and the change callback for {@link useControllableState}. */
export interface ControllableOptions<T> {
  /** The controlled value; undefined leaves the state uncontrolled. */
  readonly value: T | undefined;
  /** The start value when uncontrolled. */
  readonly defaultValue: T;
  /** Called on every change, with the next value. */
  readonly onChange: ((next: T) => void) | undefined;
}
/** `[value, setValue]` that respects a controlled `value`. */
export declare function useControllableState<T>({ value, defaultValue, onChange }: ControllableOptions<T>): readonly [T, (next: T) => void];
//#endregion