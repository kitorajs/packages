//#region src/react/use-controllable.d.ts
/** The controlled value, the uncontrolled start value and the change callback for `useControllable`. */
export interface ControllableOptions<T> {
  readonly value: T | undefined;
  readonly defaultValue: T;
  readonly onChange?: (value: T) => void;
  /**
   * Whether the host owns the value. Defaults to `value !== undefined`; pass it when `undefined` is a
   * real controlled value (a selection the host cleared), e.g. `Object.hasOwn(props, "selectedKey")`.
   */
  readonly controlled?: boolean;
}
/** `[value, setValue]` that reads the controlled value when given and keeps its own otherwise. */
export declare function useControllable<T>({ value, defaultValue, onChange, controlled }: ControllableOptions<T>): readonly [T, (next: T) => void];
//#endregion