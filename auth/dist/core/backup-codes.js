import { randomChars } from "./random.js";
//#region src/core/backup-codes.ts
/** No 0/O, 1/I/L: codes are typed from paper. */
const BACKUP_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
/** Fresh codes, formatted for display. */
function generateBackupCodes(random, options = {}) {
	const { count = 10, length = 10, group = 5 } = options;
	return Array.from({ length: count }, () => formatBackupCode(randomChars(BACKUP_CODE_ALPHABET, length, random), group));
}
/** `abcdefghjk` → `ABCDE-FGHJK`. */
function formatBackupCode(raw, group = 5) {
	return (normalizeBackupCode(raw).match(new RegExp(`.{1,${group}}`, "g")) ?? []).join("-");
}
/** What a typed code is compared as: upper case, separators and spaces removed. */
function normalizeBackupCode(input) {
	return input.toUpperCase().replace(/[^0-9A-Z]/g, "");
}
/** A plain-text file body for "Download codes". */
function backupCodesText(codes, heading) {
	return [
		heading,
		"",
		"Each code works once. Keep them somewhere safe.",
		"",
		...codes.map((c, i) => `${String(i + 1).padStart(2, " ")}. ${c}`),
		""
	].join("\n");
}
//#endregion
export { BACKUP_CODE_ALPHABET, backupCodesText, formatBackupCode, generateBackupCodes, normalizeBackupCode };
