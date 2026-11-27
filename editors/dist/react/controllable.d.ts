//#region src/react/controllable.d.ts
/** `[value, set]` where `value` is `controlled` when given, else the component's own state. */
export declare function useControllable<T>(controlled: T | undefined, defaultValue: T, onChange?: (value: T) => void): readonly [T, (next: T) => void];
//#endregion