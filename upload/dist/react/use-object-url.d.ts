//#region src/react/use-object-url.d.ts
/** `URL.createObjectURL(blob)` for the life of the component; `undefined` without a blob. */
export declare function useObjectUrl(blob: Blob | undefined | null): string | undefined;
//#endregion