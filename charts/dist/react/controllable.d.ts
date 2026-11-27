//#region src/react/controllable.d.ts
/** `[value, setValue]` that reads `controlled` when it is defined and keeps its own state otherwise. */
export declare function useControllableState<V>(controlled: V | undefined, defaultValue: V | (() => V), onChange?: (value: V) => void): [V, (next: V) => void];
//#endregion