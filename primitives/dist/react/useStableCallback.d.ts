//#region src/react/useStableCallback.d.ts
/** A stable wrapper around `callback` (which may be `undefined`: calling the wrapper then does nothing). */
export declare function useStableCallback<Args extends unknown[], Return>(callback: ((...args: Args) => Return) | undefined): (...args: Args) => Return;
//#endregion