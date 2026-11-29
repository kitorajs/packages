import { ReactNode } from "react";
//#region src/react/hydration-defaults.d.ts
/** The values a server render and the hydration pass use (a build time, a locale, a time zone). */
export interface HydrationDefaults {
  /** "Now", in ms since the epoch (the build time for a prerendered page). */
  readonly now: number;
  /** BCP 47 locale to format with (`en-US`). */
  readonly locale: string;
  /** IANA time zone to show wall times in (`UTC`). */
  readonly timeZone: string;
}
export interface HydrationDefaultsProviderProps extends HydrationDefaults {
  /** The app or subtree whose first render must not depend on the visitor. */
  readonly children?: ReactNode;
}
/** Fixes "now", the locale and the time zone for the server render and the hydration pass of everything below. */
export declare function HydrationDefaultsProvider({ now, locale, timeZone, children }: HydrationDefaultsProviderProps): import("react/jsx-runtime").JSX.Element;
/** False during the server render and the hydration pass, true after (and from the first render of a tree that is not hydrating). */
export declare function useHydrated(): boolean;
/** The runtime's own locale (what `Intl` uses when given none), read at most once per {@link RUNTIME_INTL_TTL_MS}. */
export declare function runtimeLocale(): string;
/** The runtime's own time zone (the system's), read at most once per {@link RUNTIME_INTL_TTL_MS}. */
export declare function runtimeTimeZone(): string;
/**
 * The time to render "now" with, in ms since the epoch: the provider's fixed time on the server and during hydration,
 * else the clock read at this render (as `Date.now()` in render always did).
 */
export declare function useCurrentTime(): number;
/**
 * "Now", fixed for the page: the provider's time in the server render and the hydration pass, then the moment the page
 * first rendered after hydration (or without a provider, its first render), the same value for every component until a
 * reload. For sample data and labels relative to "now" that must not move on every render: key the state built on it, so
 * it starts again from the visitor's time right after hydration.
 */
export declare function usePageTime(): number;
/** `own` when given, else the provider's locale on the server and during hydration, else the runtime's. */
export declare function useDefaultLocale(own?: string): string;
/** `own` when given, else the provider's time zone on the server and during hydration, else the system's. */
export declare function useDefaultTimeZone(own?: string): string;
//#endregion