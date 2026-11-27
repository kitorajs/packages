//#region src/react/use-controllable.d.ts
/** `[value, setValue]` that follows `value` when it is defined, else internal state. `setValue` always calls `onChange`. */
export declare function useControllableState<V>(value: V | undefined, defaultValue: V | (() => V), onChange?: (next: V) => void): readonly [V, (next: V) => void];
//#endregion