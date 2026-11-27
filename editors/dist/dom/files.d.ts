//#region src/dom/files.d.ts
/** Stores an image and answers its URL. The host's adapter uploads to its storage; the default inlines a data URL. */
export type ImageUploader = (file: File) => Promise<string>;
/** The default uploader: reads the file as a data URL (no network, no storage; fine for demos and small images). */
export declare const dataUrlUploader: ImageUploader;
/** The image files among a paste's or drop's items. */
export declare function imageFiles(list: FileList | null | undefined): File[];
/** Saves `text` as a file the browser downloads. */
export declare function downloadText(text: string, filename: string, type: string): void;
//#endregion