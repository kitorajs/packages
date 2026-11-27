import { CarouselState, UseCarouselOptions } from "../react/carousel.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/carousel.d.ts
interface CarouselContextValue extends CarouselState {
  readonly setSlideCount: (count: number) => void;
}
/** The state of the nearest `Carousel.Root`; throws outside one. */
export declare function useCarouselContext(): CarouselContextValue;
/** A class per part of the `Carousel` preset, merged after the part's own classes. */
export interface CarouselClassNames {
  /** Class for the root section. */
  readonly root?: string;
  /** Class for the header row (title, play toggle, header arrows). */
  readonly header?: string;
  /** Class for the scroll track. */
  readonly track?: string;
  /** Class for each slide. */
  readonly slide?: string;
  /** Class for the previous and next buttons. */
  readonly arrow?: string;
  /** Class for the page dots. */
  readonly dots?: string;
}
export interface CarouselRootProps extends Omit<UseCarouselOptions, "slideCount"> {
  /** The carousel parts: `Carousel.Viewport`, `Carousel.Track`, the arrows, dots and play toggle. */
  readonly children: ReactNode;
  /** Accessible name of the carousel. */
  readonly label: string;
  /** Number of slides; default whatever `Carousel.Track` counts after its first render. */
  readonly slideCount?: number;
  /** Class for the root section. */
  readonly className?: string;
}
declare function CarouselRoot({ children, label, slideCount, className, ...options }: CarouselRootProps): import("react/jsx-runtime").JSX.Element;
/** The positioning box for floating arrows around the track. */
declare function CarouselViewport({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface CarouselTrackProps {
  /** One child per slide. */
  readonly children: ReactNode;
  /** Class for the scroll track. */
  readonly className?: string;
  /** Class for each slide. */
  readonly slideClassName?: string;
}
declare function CarouselTrack({ children, className, slideClassName }: CarouselTrackProps): import("react/jsx-runtime").JSX.Element;
export interface CarouselArrowProps {
  /**
   * Whether the arrow floats over the track's edge (inside a `Carousel.Viewport`).
   * @default false
   */
  readonly floating?: boolean;
  /** Class for the arrow button. */
  readonly className?: string;
  /** Replace the chevron. */
  readonly children?: ReactNode;
}
declare function CarouselDots({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Play / pause for autoplay; renders nothing without `autoplay`. */
declare function CarouselPlayToggle({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Where the `Carousel` preset puts its arrow buttons: `overlay`, `header` or `none`. */
export declare const CAROUSEL_ARROWS: readonly ["overlay", "header", "none"];
/** An arrow placement: one of `CAROUSEL_ARROWS`. */
export type CarouselArrows = (typeof CAROUSEL_ARROWS)[number];
export interface CarouselProps extends Omit<CarouselRootProps, "slideCount"> {
  /**
   * Arrow buttons; `overlay` floats them on the slides, `header` puts them top-right, `none` hides them.
   * @default "overlay"
   */
  readonly arrows?: CarouselArrows;
  /**
   * Whether page dots show under the track; they never show with a single page.
   * @default true
   */
  readonly dots?: boolean;
  /** Content for the header row (left of the header arrows). */
  readonly title?: ReactNode;
  /** A class per part: root, header, track, slide, arrow, dots. */
  readonly classNames?: CarouselClassNames;
}
/** The preset: Root › header (title, PlayToggle, Prev/Next) › Viewport (Prev, Track, Next) › Dots. Built only from the public parts. */
declare function CarouselPreset({ children, arrows, dots, title, autoplay, className, classNames, ...rootProps }: CarouselProps): import("react/jsx-runtime").JSX.Element;
/** A scroll-snap carousel of slides (one child per slide) with arrows, page dots and optional autoplay. Compose your own from `Carousel.Root`, `Viewport`, `Track`, `Prev`, `Next`, `Dots` and `PlayToggle`. */
export declare const Carousel: typeof CarouselPreset & {
  Root: typeof CarouselRoot;
  Viewport: typeof CarouselViewport;
  Track: typeof CarouselTrack;
  Prev: ({ floating, className, children }: CarouselArrowProps) => import("react/jsx-runtime").JSX.Element;
  Next: ({ floating, className, children }: CarouselArrowProps) => import("react/jsx-runtime").JSX.Element;
  Dots: typeof CarouselDots;
  PlayToggle: typeof CarouselPlayToggle;
};
//#endregion
export {};