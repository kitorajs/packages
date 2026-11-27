import { backupCodesText } from "../core/backup-codes.js";
//#region src/dom/download.ts
/** MIME type used when the caller names none. */
const DEFAULT_TEXT_MIME = "text/plain";
/** The default: a Blob URL clicked through a temporary anchor. */
const browserFileSaver = { saveText: (filename, text, mimeType = DEFAULT_TEXT_MIME) => {
	const url = URL.createObjectURL(new Blob([text], { type: mimeType }));
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 0);
} };
/** Offers `text` as a file download through the browser default. Kept for hosts that call it directly. */
function downloadText(filename, text) {
	browserFileSaver.saveText(filename, text);
}
/** Default heading inside the downloaded file. */
const BACKUP_CODES_HEADING = "Backup codes";
/** Default file name for downloaded backup codes. */
const BACKUP_CODES_FILENAME = "backup-codes.txt";
/** Saves backup codes as the kit's plain-text file (a heading, then one code per line) through `saver`. */
function saveBackupCodes(saver, codes, options = {}) {
	saver.saveText(options.filename ?? "backup-codes.txt", backupCodesText(codes, options.heading ?? "Backup codes"));
}
//#endregion
export { BACKUP_CODES_FILENAME, BACKUP_CODES_HEADING, DEFAULT_TEXT_MIME, browserFileSaver, downloadText, saveBackupCodes };
