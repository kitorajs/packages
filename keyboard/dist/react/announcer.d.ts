import { Politeness } from "../dom/announce.js";
import { ReactNode } from "react";
//#region src/react/announcer.d.ts
/** What `useLiveAnnouncer` returns. */
export interface LiveAnnouncerValue {
  /** Speaks `text` (default `polite`); an empty text is ignored. */
  readonly announce: (text: string, politeness?: Politeness) => void;
  /** The last text announced through this provider, or `null`. */
  readonly last: string | null;
}
export interface LiveAnnouncerProps {
  /** The document whose regions are used (default the global one; pass an iframe's to speak there). */
  readonly document?: Document;
  /** Called after each announcement (a log, analytics, a test spy). */
  readonly onAnnounce?: (text: string, politeness: Politeness) => void;
  /** The tree that can call `useLiveAnnouncer`. */
  readonly children?: ReactNode;
}
/** Keeps the shared live regions mounted and provides one `announce` to everything inside. */
export declare function LiveAnnouncer({ document: doc, onAnnounce, children }: LiveAnnouncerProps): import("react/jsx-runtime").JSX.Element;
/** The nearest `LiveAnnouncer`'s value, or `null` outside one. */
export declare function useLiveAnnouncerContext(): LiveAnnouncerValue | null;
/** The nearest `LiveAnnouncer`; throws outside one (use `useAnnounce` where a provider is optional). */
export declare function useLiveAnnouncer(): LiveAnnouncerValue;
//#endregion