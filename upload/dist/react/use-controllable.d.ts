//#region src/react/use-controllable.d.ts
/** Options for {@link useControllableState}. */
export interface ControllableStateOptions<T> {
  /** The controlled value; `undefined` means uncontrolled. */
  readonly value: T | undefined;
  /** The starting value when uncontrolled. */
  readonly defaultValue: T;
  /** Every change, controlled or not. */
  readonly onChange?: (value: T) => void;
}
/** `[value, setValue]` that defers to `value` when it is given. */
export declare function useControllableState<T>({ value, defaultValue, onChange }: ControllableStateOptions<T>): readonly [T, (next: T | ((current: T) => T)) => void];
//#endregion