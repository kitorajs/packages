//#region src/react/useValueChanged.d.ts
/** Calls `onChange` with the previous value after every commit in which `value` differs from the last commit's. */
export declare function useValueChanged<Value>(value: Value, onChange: (previousValue: Value) => void): void;
//#endregion