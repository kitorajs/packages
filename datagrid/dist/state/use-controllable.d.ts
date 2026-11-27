//#region src/state/use-controllable.d.ts
/**
 * Controlled-or-uncontrolled state: a defined `value` wins, else own state seeded by `initial`; returns the value and a setter that also calls `onChange`.
 */
export declare function useControllable<V>(value: V | undefined, initial: V, onChange?: (next: V) => void): readonly [V, (next: V) => void];
//#endregion