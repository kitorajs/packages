//#region src/dom/animation.d.ts
/** Cancel a pending {@link runAfterAnimations}. Safe to call twice and after the callback ran. */
export type Cancel = () => void;
/** What {@link runAfterAnimations} waits for. */
export interface AfterAnimationsOptions {
  /** Wait for the animations of `element`'s descendants too (a dialog scaling in inside a scroll area). Default: `element` itself only. */
  readonly subtree?: boolean;
}
/**
 * Run `callback` once the animations and transitions running on `element` itself (and, with `subtree`, on
 * what it contains) have finished: at the next frame, so a state change made just before the call (a data
 * attribute that starts a transition) has been seen by style, and then right away when there are none (an engine
 * without the Web Animations API has none). An animation cancelled under us (a property it depends on changed)
 * is looked for again at the next frame, for the ones that replaced it. Returns a cancel function; after it
 * `callback` never runs.
 *
 * This is the ONE wait for animations: presence (popups, dialogs, tab panels, the avatar image), a
 * collapsible panel and a scroll area all ask here.
 */
export declare function runAfterAnimations(element: Element, callback: () => void, { subtree }?: AfterAnimationsOptions): Cancel;
/** Run `callback` at the next animation frame (the "starting style" frame of an enter); returns the cancel. */
export declare function afterNextFrame(callback: () => void): Cancel;
/** How a disclosure panel animates its size: by a CSS animation (keyframes on `data-open` / `data-closed`), a CSS transition, or not at all. */
export type PanelAnimationKind = "animation" | "transition" | "none";
/**
 * Read which kind of motion `element` is styled with, from its computed style: a named animation wins when
 * both are present would be ambiguous, so a panel using both is read as an animation.
 */
export declare function panelAnimationKind(element: Element): PanelAnimationKind;
/** Schedule `callback` two frames from now (the first frame paints the state just committed, the second starts the change). Returns a cancel function. */
export declare function afterNextPaint(callback: () => void): Cancel;
//#endregion