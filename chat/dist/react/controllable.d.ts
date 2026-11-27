//#region src/react/controllable.d.ts
/** The controlled value, the uncontrolled start value and the change callback for {@link useControllable}. */
export interface ControllableOptions<T> {
  /** The controlled value; `undefined` means uncontrolled. */
  readonly value: T | undefined;
  readonly defaultValue: T;
  readonly onChange?: (next: T) => void;
}
/** `[value, setValue]` that is controlled when `value` is defined and uncontrolled otherwise. */
export declare function useControllable<T>({ value, defaultValue, onChange }: ControllableOptions<T>): readonly [T, (next: T) => void];
//#endregion