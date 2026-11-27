import { OverlayKind, PolicyReason } from "./vocabulary.js";
//#region src/core/policy.d.ts
/**
 * `outside: "when-pristine"` lets an outside press close the entry only while
 * no guard reports dirty; when dirty the press is ignored (no confirm), which is
 * the right default for forms. `outside: true` on a dirty entry routes
 * through the guard instead (dirty → confirm).
 */
export declare const WHEN_PRISTINE = "when-pristine";
/**
 * `outside: "resolve"` turns an outside press (or focus leaving an anchored
 * entry) into the entry's own decision instead of a dismissal: the stack calls
 * the commit the body registered (`useOutsideCommit`), which usually resolves
 * with the draft, so "click away saves" (O12). Guards are not asked, because
 * resolving is the overlay's decision; busy still refuses it. An entry with
 * this policy and no commit registered fails loudly rather than guessing.
 */
export declare const RESOLVE_ON_OUTSIDE = "resolve";
/**
 * `escape: "back-first"`: while the body's view stack (`useOverlayNav`) can go
 * back, Escape pops one view and the entry stays open; at the first view it
 * closes as usual (O9). With no view stack registered it behaves like `true`.
 */
export declare const BACK_FIRST = "back-first";
/**
 * One switch per gesture. Keys are exactly `PolicyReason` (adding a gesture
 * breaks this type); `outside` and `escape` also take the modes above.
 */
export type DismissPolicy = { readonly [K in PolicyReason]: K extends "outside" ? boolean | typeof WHEN_PRISTINE | typeof RESOLVE_ON_OUTSIDE : K extends "escape" ? boolean | typeof BACK_FIRST : boolean; };
/**
 * Defaults per kind.
 * - `dialog`: every gesture except Back (Back for non-route overlays is opt-in).
 * - `alertdialog`: no outside press: a blocking decision is never made by a stray click.
 * - `popover`: like dialog; light dismiss is what a popover is.
 * - `panel`: Escape only (the binding routes Escape to a non-modal panel only while focus is inside it).
 */
export declare const DEFAULT_DISMISS: { readonly [K in OverlayKind]: DismissPolicy; };
/**
 * `modal: true` = inert outside + focus trap + scroll lock; `"trap-focus"` = focus
 * trap only (the page stays scrollable and visible to AT); `false` = neither.
 */
export type ModalMode = boolean | "trap-focus";
/** Dialogs block the page; popovers and panels do not. */
export declare const DEFAULT_MODAL: { readonly [K in OverlayKind]: ModalMode; };
/**
 * The kind's defaults with a caller's partial override on top. Key by key with
 * `??` rather than a spread, so an explicit `{ escape: undefined }` (common when
 * a preset forwards an optional prop) keeps the default instead of erasing it.
 */
export declare function resolveDismissPolicy(kind: OverlayKind, override?: Partial<DismissPolicy>): DismissPolicy;
//#endregion