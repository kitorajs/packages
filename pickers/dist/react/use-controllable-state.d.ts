//#region src/react/use-controllable-state.d.ts
/** What `useControllableState` takes: a controlled value or a default, and the change callback. */
export interface ControllableStateOptions<T> {
  /** The controlled value; `undefined` hands the state to the component. */
  readonly value: T | undefined;
  /** Initial value when uncontrolled. */
  readonly defaultValue: T | (() => T);
  /** Called with every change, controlled or not. */
  readonly onChange?: (value: T) => void;
}
/** `[value, setValue]` that reads `value` when controlled and its own state otherwise, and always reports through `onChange`. */
export declare function useControllableState<T>({ value, defaultValue, onChange }: ControllableStateOptions<T>): readonly [T, (next: T) => void];
//#endregion