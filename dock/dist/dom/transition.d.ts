//#region src/dom/transition.d.ts
/** True when a commit in `doc` should animate: the API exists and the user has not asked for reduced motion. */
export declare function canAnimateCommit(doc: Document): boolean;
/** Runs `update` inside a view transition when `canAnimateCommit`, else at once. */
export declare function commitWithTransition(doc: Document, update: () => void): void;
//#endregion