//#region src/react/scroll-lock.d.ts
/** `reference` picks the document (an element inside an iframe locks that frame); default the global one. */
export declare function useScrollLock(enabled: boolean, reference?: Element | null): void;
//#endregion