//#region src/core/format.d.ts
/** `ada.lovelace@example.com` → `a•••••••••••e@example.com`. */
export declare function maskEmail(email: string): string;
/** `+14155550142` → `+1 ••• ••• 0142`. */
export declare function maskPhone(phone: string): string;
/** "just now", "5 minutes ago", "3 days ago". */
export declare function relativeTime(epochMs: number, nowMs: number, locale?: string): string;
/** "Ada Lovelace" → "AL"; falls back to the email's first letter. */
export declare function initials(name: string, email?: string): string;
/** `mm:ss` for a cooldown. */
export declare function formatCountdown(seconds: number): string;
//#endregion