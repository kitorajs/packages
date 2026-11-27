//#region src/core/composer.d.ts
/** A command the composer's `/` menu offers, with its description and optional hint and group. */
export interface SlashCommand {
  /** Typed after the slash, no spaces: `summarize` for `/summarize`. */
  readonly name: string;
  readonly description: string;
  /** Placeholder shown after the command once picked, e.g. "<url>". */
  readonly hint?: string;
  /** Optional grouping label in the menu ("Tools", "Format"). */
  readonly group?: string;
}
/**
 * The slash query under the caret, or null when there is none. A command is
 * typed at the very start of the message (`/sum|`) and ends at the first space,
 * so `/summarize this` past the space is plain text again.
 */
export declare function slashQuery(text: string, caret: number): string | null;
/** Commands matching `query`: name prefix first, then name or description containing it; stable within each tier. */
export declare function matchCommands(commands: readonly SlashCommand[], query: string): SlashCommand[];
/** The text after the composer picks `command`: the command, a space, and whatever followed the old query. */
export declare function applyCommand(text: string, command: SlashCommand): string;
/** "1.2 MB", "340 KB", "12 B": short sizes for attachment chips. */
export declare function formatBytes(bytes: number): string;
/** The size, count and type limits files must pass to be attached. */
export interface AttachmentRules {
  /** Largest file in bytes; default 20 MB. */
  readonly maxBytes?: number;
  /** Most files per message; default 10. */
  readonly maxFiles?: number;
  /** Accepted MIME patterns (`image/*`, `application/pdf`); default any. */
  readonly accept?: readonly string[];
}
/** The largest attachment, in bytes, when `maxBytes` is not set (20 MB). */
export declare const DEFAULT_MAX_ATTACHMENT_BYTES: number;
/** The most attachments per message when `maxFiles` is not set. */
export declare const DEFAULT_MAX_ATTACHMENTS = 10;
/** Why a file is refused, or null when it is fine; `existing` is how many are already attached. */
export declare function rejectAttachment(file: {
  readonly name: string;
  readonly size: number;
  readonly type: string;
}, existing: number, rules?: AttachmentRules): string | null;
//#endregion