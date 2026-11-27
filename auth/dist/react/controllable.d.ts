//#region src/react/controllable.d.ts
/** State that is controlled when `value` is given and kept inside otherwise; `onChange` is called in both modes. */
export declare function useControllableState<T>(options: {
  readonly value?: T;
  readonly defaultValue: T;
  readonly onChange?: (next: T) => void;
}): readonly [T, (next: T | ((prev: T) => T)) => void];
//#endregion