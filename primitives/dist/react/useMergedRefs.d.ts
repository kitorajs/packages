import * as React from "react";
//#region src/react/useMergedRefs.d.ts
type Ref<T> = React.Ref<T> | undefined;
/** Merge up to four refs into one callback ref. */
export declare function useMergedRefs<T>(a: Ref<T>, b?: Ref<T>, c?: Ref<T>, d?: Ref<T>): React.RefCallback<T> | null;
/** Merge any number of refs into one callback ref. */
export declare function useMergedRefsN<T>(refs: Ref<T>[]): React.RefCallback<T> | null;
//#endregion
export {};