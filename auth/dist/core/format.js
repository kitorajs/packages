//#region src/core/format.ts
/** `ada.lovelace@example.com` → `a•••••••••••e@example.com`. */
function maskEmail(email) {
	const [local = "", domain = ""] = email.split("@");
	if (!domain) return email;
	if (local.length <= 2) return `${local[0] ?? ""}•@${domain}`;
	return `${local[0]}${"•".repeat(Math.min(local.length - 2, 6))}${local[local.length - 1]}@${domain}`;
}
/** `+14155550142` → `+1 ••• ••• 0142`. */
function maskPhone(phone) {
	const digits = phone.replace(/\D/g, "");
	return `${phone.startsWith("+") ? "+" : ""}${digits.slice(0, Math.max(0, digits.length - 10))} ••• ••• ${digits.slice(-4)}`.trim();
}
const UNITS = [
	["year", 31536e3],
	["month", 2592e3],
	["week", 604800],
	["day", 86400],
	["hour", 3600],
	["minute", 60]
];
/** Below this many seconds the time reads "just now". */
const JUST_NOW_S = 45;
/** "just now", "5 minutes ago", "3 days ago". */
function relativeTime(epochMs, nowMs, locale = "en") {
	const seconds = Math.round((epochMs - nowMs) / 1e3);
	if (Math.abs(seconds) < JUST_NOW_S) return "just now";
	const fmt = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
	for (const [unit, size] of UNITS) if (Math.abs(seconds) >= size) return fmt.format(Math.round(seconds / size), unit);
	return fmt.format(Math.round(seconds / 60), "minute");
}
/** "Ada Lovelace" → "AL"; falls back to the email's first letter. */
function initials(name, email = "") {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	return (parts.length >= 2 ? `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}` : parts[0]?.slice(0, 2) ?? email.slice(0, 1)).toUpperCase();
}
/** `mm:ss` for a cooldown. */
function formatCountdown(seconds) {
	const s = Math.max(0, Math.ceil(seconds));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
//#endregion
export { formatCountdown, initials, maskEmail, maskPhone, relativeTime };
