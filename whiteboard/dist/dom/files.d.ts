//#region src/dom/files.d.ts
/** Rasterise an SVG document to a PNG blob at `scale` × its intrinsic size (2 = retina). */
export declare function svgToPng(svg: string, options?: {
  readonly scale?: number;
  readonly background?: string;
}): Promise<Blob>;
/** Offer `blob` as a download named `filename`. */
export declare function downloadBlob(blob: Blob, filename: string): void;
/** Save `text` as a download named `filename`, with MIME `type`. */
export declare const downloadText: (text: string, filename: string, type?: string) => void;
/** Let the user pick one file; resolves null when the picker is dismissed. */
export declare function pickFile(accept: string): Promise<File | null>;
/** What "Open…" hands back: anything that can be read as text (a `File`, a fetched body, a stub). */
export interface PickedFile {
  readonly name?: string;
  text(): Promise<string>;
}
/**
 * The file seam behind every export and "Open…": how an SVG becomes a PNG, where a finished file
 * goes, and where an opened one comes from. `browserBoardFiles` (the default) rasterises with a 2D
 * canvas, saves through a download link and opens with a file picker; a host swaps the whole object
 * to upload exports to its server, write through the File System Access API, or capture them in tests.
 */
export interface BoardFiles {
  /** SVG document → PNG blob at `scale` × its intrinsic size. */
  rasterize(svg: string, options: {
    readonly scale: number;
    readonly background?: string;
  }): Promise<Blob>;
  /** Deliver a finished file (a download by default). */
  save(blob: Blob, filename: string): void | Promise<void>;
  /** Ask for one file; null when the user cancels. */
  pick(accept: string): Promise<PickedFile | null>;
}
/** The default `BoardFiles`: canvas rasterising, download links and the native file picker. */
export declare const browserBoardFiles: BoardFiles;
//#endregion