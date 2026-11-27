//#region src/react/presence.d.ts
/** Phases of an animated branch, mirrored on its host as `data-state`. Canonical list. */
export declare const PRESENCE_STATES: {
  readonly entered: "entered";
  readonly exiting: "exiting";
};
/** One of {@link PRESENCE_STATES}: the phase of an animated branch. */
export type PresenceState = (typeof PRESENCE_STATES)[keyof typeof PRESENCE_STATES];
/** The attribute CSS selects on: `[data-state="exiting"] > * { animation: … }`. */
export declare const PRESENCE_ATTR = "data-state";
/** Upper bound of an exit (ms): an animation that never finishes (an infinite one, a bug) cannot keep values held forever. */
export declare const EXIT_TIMEOUT_MS = 1000;
/** `exit` options of `<When>` / `<Variant>` (`exit` alone = defaults). */
export interface ExitOptions {
  /**
   * Cap on the exit, ms ({@link EXIT_TIMEOUT_MS}).
   * @default 1000
   */
  timeoutMs?: number;
  /** Called once the branch has left the DOM and its hidden values were cleared (per `whenHidden`). */
  onExitComplete?: () => void;
}
/** What a field inside an animated branch sees. */
export interface PresenceFrame {
  /** True while the branch animates out: the field renders as active (inert) with its held value. */
  readonly exiting: boolean;
  /** Report a field path; returns the un-report. Reaches every enclosing animated branch. */
  collect(path: string): () => void;
}
/** The enclosing animated branch's frame (null outside one), read by the fields inside it. */
export declare const PresenceContext: import("react").Context<PresenceFrame | null>;
/**
 * Resolve when the exit animations under `host` finish, or after `timeoutMs`.
 * Waits one frame first so the `exiting` styles apply and their animations
 * exist. Without the Web Animations API (an old browser, jsdom) it resolves on
 * that frame: no animation can be observed, so none is waited for.
 */
export declare function waitForExit(host: Element, timeoutMs: number): Promise<void>;
//#endregion