//#region src/dom/download.d.ts
/** Offers `text` to the user as a file named `filename`. */
export interface FileSaver {
  readonly saveText: (filename: string, text: string, mimeType?: string) => void;
}
/** MIME type used when the caller names none. */
export declare const DEFAULT_TEXT_MIME = "text/plain";
/** The default: a Blob URL clicked through a temporary anchor. */
export declare const browserFileSaver: FileSaver;
/** Offers `text` as a file download through the browser default. Kept for hosts that call it directly. */
export declare function downloadText(filename: string, text: string): void;
/** Default heading inside the downloaded file. */
export declare const BACKUP_CODES_HEADING = "Backup codes";
/** Default file name for downloaded backup codes. */
export declare const BACKUP_CODES_FILENAME = "backup-codes.txt";
/** Saves backup codes as the kit's plain-text file (a heading, then one code per line) through `saver`. */
export declare function saveBackupCodes(saver: FileSaver, codes: readonly string[], options?: {
  readonly heading?: string;
  readonly filename?: string;
}): void;
//#endregion