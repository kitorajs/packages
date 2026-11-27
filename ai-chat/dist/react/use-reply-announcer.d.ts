import { ChatState } from "../core/store.js";
//#region src/react/use-reply-announcer.d.ts
/** How much of a finished reply the live region reads out. */
export declare const ANNOUNCE_CHARS = 160;
/** The text a polite live region should read out: the start of each reply once it finishes streaming. */
export declare function useReplyAnnouncement(state: ChatState): string;
//#endregion