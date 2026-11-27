//#region src/react/controllable.d.ts
/** Controlled-or-uncontrolled state: uses `value` when defined, else its own state seeded by `defaultValue`; the setter calls `onChange` in both modes. */
export declare function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void): readonly [T, (next: T | ((prev: T) => T)) => void];
//#endregion