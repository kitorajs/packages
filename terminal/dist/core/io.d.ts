//#region src/core/io.d.ts
/** Puts text somewhere the user can paste it from. May be async (the async clipboard API is). */
export type TextCopier = (text: string) => void | Promise<unknown>;
/** Hands the user a text file (a browser download by default, a native save dialog in a desktop shell). */
export type TextDownloader = (fileName: string, text: string) => void;
//#endregion