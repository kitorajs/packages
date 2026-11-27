import { SubmitError } from "../core/submit-error.js";
import { IntegrityReason } from "../core/submit-integrity.js";
import "../core/index.js";
import { ReactElement } from "react";
//#region src/react/integrity.d.ts
/** What `useHoneypot` returns: the hidden trap field to render and the checks to run on submit. */
export interface HoneypotApi {
  /** Render this hidden field somewhere inside the form. Bots fill it; humans can't see it. */
  HoneypotField: () => ReactElement;
  /** True if the submission looks automated: honeypot filled, or submitted faster than `minMs`. */
  isLikelyBot: () => boolean;
  /** Which trap fired, or `undefined` when the submission looks human. */
  verdict: () => IntegrityReason | undefined;
}
/**
 * Honeypot + timing trap. Returns a visually-hidden field and a check to
 * call in your submit handler. `minMs` is the minimum plausible fill time (a
 * sub-second submit is almost always a bot); `0` turns the timing trap off.
 */
export declare function useHoneypot(opts?: {
  minMs?: number;
  name?: string;
}): HoneypotApi;
/**
 * `<Form integrity>` — the traps a form runs on every submit, after validation
 * passes and before the handler. A refused submit ends in status `error` with a
 * `SubmitError` (`code: "integrity"`, the catalog's `integrity.rejected` message
 * or the `check`'s own); the handler never runs and every value is kept.
 * `true` is every default (honeypot `company_url`, 1200 ms).
 */
export interface FormIntegrity {
  /** Name of the hidden trap input (posted natively, so a server can check it too); `false` turns the honeypot off. */
  honeypot?: string | false;
  /** Minimum plausible fill time from when the form appeared, ms; `0` turns the timing trap off. */
  minFillMs?: number;
  /** Your own check, run after the traps pass: return a message to refuse the submit (shown form-level). */
  check?: () => string | undefined | Promise<string | undefined>;
  /** Called with the reason whenever a submit is refused (analytics, logging). */
  onReject?: (reason: IntegrityReason) => void;
}
/** What `<Form>` needs from its integrity option: the trap to render and the gate to hand the store. */
export interface IntegrityGate {
  /** The hidden trap input, or `null` when the honeypot is off or integrity is not set. */
  trap: ReactElement | null;
  /** The submit gate, or `undefined` when integrity is not set (see `SubmitOpts.gate`). */
  gate: (() => Promise<SubmitError | undefined>) | undefined;
}
/** Resolves `<Form integrity>` to a trap + a submit gate. Hooks always run; with no integrity it returns nothing to do. */
export declare function useIntegrityGate(integrity: FormIntegrity | boolean | undefined): IntegrityGate;
//#endregion