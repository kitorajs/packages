import { randomChars } from "./random.js";
//#region src/core/totp.ts
/** RFC 4648 base32 alphabet, the one authenticator apps expect. */
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
/** 160 bits, the RFC 4226 recommendation, as 32 base32 characters. */
const TOTP_SECRET_LENGTH = 32;
/** A fresh base32 secret. */
function generateTotpSecret(random, length = 32) {
	return randomChars(BASE32_ALPHABET, length, random);
}
/** The secret in groups of four for manual entry ("ABCD EFGH …"). */
function groupSecret(secret, size = 4) {
	return (secret.match(new RegExp(`.{1,${size}}`, "g")) ?? []).join(" ");
}
/** The key URI. Defaults are left out, as Google Authenticator's own exports do. */
function totpUri(options) {
	const label = `${encodeURIComponent(options.issuer)}:${encodeURIComponent(options.account)}`;
	const params = [`secret=${options.secret.replace(/\s+/g, "").toUpperCase()}`, `issuer=${encodeURIComponent(options.issuer)}`];
	if (options.algorithm && options.algorithm !== "SHA1") params.push(`algorithm=${options.algorithm}`);
	if (options.digits && options.digits !== 6) params.push(`digits=${options.digits}`);
	if (options.period && options.period !== 30) params.push(`period=${options.period}`);
	return `otpauth://totp/${label}?${params.join("&")}`;
}
/** Seconds left in the current TOTP window, for a countdown ring. */
function totpSecondsLeft(nowMs, period = 30) {
	return period - Math.floor(nowMs / 1e3) % period;
}
//#endregion
export { BASE32_ALPHABET, TOTP_SECRET_LENGTH, generateTotpSecret, groupSecret, totpSecondsLeft, totpUri };
