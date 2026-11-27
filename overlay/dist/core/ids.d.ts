//#region src/core/ids.d.ts
/** The id of one overlay entry. Unique per stack; never reused after the entry closes. */
export type OverlayId = `overlay-${string}`;
/** Mints ids for one stack. Injectable (`StackOptions.createId`) so SSR and tests can make them deterministic. */
export type OverlayIdFactory = () => OverlayId;
/** The default factory: a per-stack counter, so two stacks on one page never share ids by accident of order. */
export declare function counterIds(prefix?: string): OverlayIdFactory;
//#endregion