import { AnnounceResultsOptions, Politeness } from "../dom/announce.js";
//#region src/react/a11y.d.ts
/** The single-character switch (K129): whether character shortcuts are on, and a setter. */
export declare function useCharacterKeys(): readonly [boolean, (enabled: boolean) => void];
/** Speaks every command result through the shared live region while mounted (K133). */
export declare function useAnnounceResults(options?: AnnounceResultsOptions): void;
/**
 * A function that speaks text through the shared live region (K133), for
 * results that are not command runs. Inside a `<LiveAnnouncer>` it speaks
 * through that provider (same regions, and the provider's `last` updates);
 * outside one it takes its own handle on the shared regions while mounted.
 */
export declare function useAnnounce(): (text: string, politeness?: Politeness) => void;
//#endregion