//#region src/react/controllable.d.ts
/** `value` wins when given; otherwise the component keeps its own state seeded by `initial`. */
export declare function useControllable<V>(value: V | undefined, initial: V, onChange?: (next: V) => void): readonly [V, (next: V) => void];
//#endregion