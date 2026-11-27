import { InvokedBy } from "../core/vocabulary.js";
import { Middleware, RunResult } from "../core/commands.js";
import { Keyboard } from "../core/keyboard.js";
//#region src/dom/announce.d.ts
/** How urgently a message interrupts the reader. */
export declare const POLITENESS: readonly ["polite", "assertive"];
/** One of `POLITENESS`: `polite` waits for the reader to pause, `assertive` interrupts. */
export type Politeness = (typeof POLITENESS)[number];
/** Marks the kit's live regions (tests and the gallery find them by it). */
export declare const ANNOUNCER_ATTR = "data-kb-announcer";
/**
 * Delay between clearing the region and writing the message. Screen readers
 * announce a live region on a content change; writing the same text twice in a
 * row is no change, so the region is emptied first and filled a moment later.
 */
export declare const ANNOUNCE_DELAY_MS = 50;
/** A handle on the kit's shared live regions, from `createAnnouncer`; speaks text to screen readers. */
export interface Announcer {
  /** Speaks `text` through the shared region (default `polite`). An empty text is ignored. */
  announce(text: string, options?: {
    readonly politeness?: Politeness;
  }): void;
  /** The last text announced (the gallery shows it; tests read it). */
  last(): string | null;
  /** Releases this handle; the regions leave the DOM with the last one. */
  release(): void;
}
/** An announcer on `doc`; returns a silent one where there is no DOM (SSR). */
export declare function createAnnouncer(doc?: Document | undefined): Announcer;
/** One message to speak, or `null` for silence. */
export interface Announcement {
  readonly text: string;
  readonly politeness: Politeness;
}
/** The default message for a run's result (see the header). `title` is the command's title now. */
export declare function resultAnnouncement(result: RunResult, title: string): Announcement | null;
/** Options for `announceResults` and `announceResultsMiddleware`: the message for each run and which surfaces are announced. */
export interface AnnounceResultsOptions {
  /** Replaces the default message (`resultAnnouncement`); return `null` for silence. */
  readonly message?: (result: RunResult, title: string, invokedBy: InvokedBy) => Announcement | null;
  /** Which surfaces are announced (default all: a palette run is as silent as a key press otherwise). */
  readonly invokedBy?: readonly InvokedBy[];
}
/** The middleware name, so another middleware can tell it from its own in a chain. */
export declare const ANNOUNCE_MIDDLEWARE = "keyboard.announce";
/** A middleware that speaks every run's result through `announcer` (K133). */
export declare function announceResultsMiddleware(keyboard: Keyboard, announcer: Announcer, options?: AnnounceResultsOptions): Middleware;
/** Installs `announceResultsMiddleware` with its own announcer until the returned function is called. */
export declare function announceResults(keyboard: Keyboard, options?: AnnounceResultsOptions & {
  readonly document?: Document;
}): () => void;
//#endregion