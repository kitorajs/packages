import { FocusEvent, KeyboardEvent, RefObject } from "react";
//#region src/react/carousel.d.ts
/** Most slides a page may show; more would make each slide too narrow to read. */
export declare const MAX_PER_VIEW = 6;
/** Options for `useCarousel`: the slide count, layout, looping, autoplay, and the page and playing state (controlled or not). */
export interface UseCarouselOptions {
  /** How many slides the carousel holds. */
  readonly slideCount: number;
  /**
   * Slides visible at once (1–6).
   * @default 1
   */
  readonly perView?: number | undefined;
  /**
   * Gap between slides in px.
   * @default 12
   */
  readonly gap?: number | undefined;
  /**
   * Whether stepping wraps from the last page to the first.
   * @default false
   */
  readonly loop?: boolean | undefined;
  /** Advance every N ms while playing. */
  readonly autoplay?: number | undefined;
  /** Controlled page (0-based). */
  readonly page?: number | undefined;
  /**
   * The first page when uncontrolled (0-based).
   * @default 0
   */
  readonly defaultPage?: number | undefined;
  /** Called when the page changes, with the new page (0-based). */
  readonly onPageChange?: ((page: number) => void) | undefined;
  /** Controlled autoplay on/off (the play / pause button). */
  readonly playing?: boolean | undefined;
  /** Whether autoplay starts on when uncontrolled; by default it is on when `autoplay` is set. */
  readonly defaultPlaying?: boolean | undefined;
  /** Called when autoplay is turned on or off, with whether it now plays. */
  readonly onPlayingChange?: ((playing: boolean) => void) | undefined;
}
export interface CarouselState {
  /** The current page (0-based). */
  readonly page: number;
  /** How many pages there are. */
  readonly pages: number;
  /** Slides per page after clamping to 1 through `MAX_PER_VIEW`. */
  readonly perView: number;
  /** Gap between slides in px. */
  readonly gap: number;
  /** How many slides the carousel holds. */
  readonly slideCount: number;
  /** Whether there is a page before this one (always true when looping). */
  readonly canPrev: boolean;
  /** Whether there is a page after this one (always true when looping). */
  readonly canNext: boolean;
  /** Step `delta` pages (wraps when looping). */
  readonly go: (delta: number) => void;
  /** Goes to page `page` (0-based) and scrolls the track there. */
  readonly goTo: (page: number) => void;
  /** The autoplay interval in ms; `undefined` when the carousel does not autoplay. */
  readonly autoplay: number | undefined;
  /** Whether autoplay is on (it still holds while `paused`). */
  readonly playing: boolean;
  /** Turns autoplay on or off. */
  readonly setPlaying: (playing: boolean) => void;
  /** Hover or focus inside: autoplay holds. */
  readonly paused: boolean;
  /** Ref for the scroll-snap track element; the page is read from its scroll position. */
  readonly trackRef: RefObject<HTMLDivElement | null>;
  /** Whether slide `index` is on the current page (off-page slides are inert). */
  readonly isVisible: (index: number) => boolean;
  /** Spread on the root: pause on hover and focus. */
  readonly rootProps: {
    readonly onMouseEnter: () => void;
    readonly onMouseLeave: () => void;
    readonly onFocus: () => void;
    readonly onBlur: (event: FocusEvent<HTMLElement>) => void;
  };
  /** Spread on the scroll track. */
  readonly trackProps: {
    readonly onScroll: () => void;
    readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  };
}
/** The carousel's behaviour without markup: the page read from the scroll-snap track, stepping, arrow keys on the track and autoplay that pauses on hover, focus and reduced motion. Use it to draw a carousel of your own. */
export declare function useCarousel({ slideCount, perView, gap, loop, autoplay, page: pageProp, defaultPage, onPageChange, playing: playingProp, defaultPlaying, onPlayingChange }: UseCarouselOptions): CarouselState;
//#endregion