//#region src/dom/motion.d.ts
/** True when the user asked for reduced motion; false where `matchMedia` does not exist (SSR, tests). */
export declare function prefersReducedMotion(): boolean;
/** True when `el` lays out right to left. */
export declare function isRtl(el: Element): boolean;
//#endregion