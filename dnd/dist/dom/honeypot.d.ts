import { Point } from "../core/geometry.js";
//#region src/dom/honeypot.d.ts
/** Marks the honey-pot element, for tests and for app CSS that must ignore it. */
export declare const HONEYPOT_ATTR = "data-dnd-honeypot";
/** The honey pot never outlives this, even without input. */
export declare const HONEYPOT_TTL_MS = 1000;
/** Places the honey pot at `point`; returns its removal (also run on the next move, press or timeout). */
export declare function installHoneypot(doc: Document, point: Point): () => void;
//#endregion