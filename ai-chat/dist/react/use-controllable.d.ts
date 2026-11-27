//#region src/react/use-controllable.d.ts
/**
 * `[value, setValue, getLatest]`: reads `value` when the caller passes one (controlled) and its own
 * state otherwise. `setValue` always reports through `onChange`; uncontrolled, it also updates.
 * `getLatest` returns the newest value, including one set earlier in the same event before React
 * re-rendered (two files added in one drop both see the first).
 */
export declare function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void): readonly [T, (next: T) => void, () => T];
//#endregion