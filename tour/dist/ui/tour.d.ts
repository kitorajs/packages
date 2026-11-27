import { TourController } from "../react/tour.js";
import "../react/index.js";
import { TourMessages } from "./messages.js";
import { TourSpotlightProps } from "./spotlight.js";
import { ComponentProps, ReactNode } from "react";
import { Button } from "@kitora/ui/button";
//#region src/ui/tour.d.ts
interface RootProps<Context> {
  /** The controller from `useTour` that every part reads. */
  readonly tour: TourController<Context>;
  /** Overrides for the built-in texts. */
  readonly messages?: Partial<TourMessages>;
  /** The tour's parts. */
  readonly children: ReactNode;
}
/** The root of a composed tour: hands the controller and messages to every `Tour.*` part inside it. */
declare function Root<Context>({ tour, messages, children }: RootProps<Context>): import("react/jsx-runtime").JSX.Element;
type SpotlightProps = Omit<TourSpotlightProps, "target" | "interactive" | "padding"> & {
  /** Click on the dim area: default nothing (a stray click must not end the tour). */
  readonly onBackdropClick?: () => void;
};
/** The dimmed page with a hole over the current step's target; takes the step's padding and lets clicks through on interactive steps. */
declare function Spotlight(props: SpotlightProps): import("react/jsx-runtime").JSX.Element | null;
interface TourPopoverProps {
  /** The card, usually `Tour.Card`. */
  readonly children: ReactNode;
  /** Class for the popover surface. */
  readonly className?: string;
  /**
   * Gap between target and card, px; large enough by default that the card clears the spotlight padding.
   * @default 12
   */
  readonly sideOffset?: number;
}
/** The overlay-kit popover that holds the card, anchored to the current target (or centred) and open while the tour runs. */
declare function TourPopover({ children, className, sideOffset }: TourPopoverProps): import("react/jsx-runtime").JSX.Element;
/** The card inside `Tour.Popover`; marks keys pressed inside it as the tour's and hides itself while the target is being looked for. */
declare function Card({ className, children, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The card's top row, holding `Tour.Title` and `Tour.Close`. */
declare function Header({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The step's heading; shows the current step's `title` unless given children. */
declare function Title({ className, children, ...props }: ComponentProps<"h2">): import("react/jsx-runtime").JSX.Element;
/** The step's text; shows the current step's `body` unless given children, and renders nothing when there is none. */
declare function Body({ className, children, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element | null;
/** `text` = "2 of 5"; `dots` = one dot per step (clickable); `bar` = a thin progress bar. */
export declare const TOUR_PROGRESS_VARIANTS: readonly ["text", "dots", "bar"];
/** How `Tour.Progress` shows progress: one of `TOUR_PROGRESS_VARIANTS`. */
export type TourProgressVariant = (typeof TOUR_PROGRESS_VARIANTS)[number];
interface ProgressProps {
  /**
   * How progress is drawn.
   * @default "text"
   */
  readonly variant?: TourProgressVariant;
  /**
   * `dots` only: whether a dot jumps to its step when clicked. False draws read-only dots.
   * @default true
   */
  readonly navigable?: boolean;
  /** Class for the progress element. */
  readonly className?: string;
}
/** Where the user is in the tour, as text, dots or a bar; counts only the steps that apply. */
declare function Progress({ variant, navigable, className }: ProgressProps): import("react/jsx-runtime").JSX.Element;
/** The card's bottom row, holding the progress and the buttons. */
declare function Footer({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
type ButtonProps = Omit<ComponentProps<typeof Button>, "onClick">;
/** The Back button; hidden on the first step. */
declare function Back({ children, ...props }: ButtonProps): import("react/jsx-runtime").JSX.Element | null;
/** Hidden on a step that advances by a click on its target (the card says what to press), unless `always`. */
declare function Next({ children, always, ...props }: ButtonProps & {
  /**
   * Whether to show the button even on a step that advances by a click on its target.
   * @default false
   */
  readonly always?: boolean;
}): import("react/jsx-runtime").JSX.Element | null;
/** The Skip button, which ends the tour early; hidden on the last step. */
declare function Skip({ children, className, ...props }: ButtonProps): import("react/jsx-runtime").JSX.Element | null;
/** The × button in the header, which skips the tour. */
declare function Close({ className, ...props }: ButtonProps): import("react/jsx-runtime").JSX.Element;
/** The tour's parts; every preset in this kit is built from these. */
export declare const Tour: {
  readonly Root: typeof Root;
  readonly Spotlight: typeof Spotlight;
  readonly Popover: typeof TourPopover;
  readonly Card: typeof Card;
  readonly Header: typeof Header;
  readonly Title: typeof Title;
  readonly Body: typeof Body;
  readonly Progress: typeof Progress;
  readonly Footer: typeof Footer;
  readonly Back: typeof Back;
  readonly Next: typeof Next;
  readonly Skip: typeof Skip;
  readonly Close: typeof Close;
};
/** A class per part of the `ProductTour` preset, so a host restyles one piece without rebuilding the card. */
export interface ProductTourClassNames {
  readonly spotlight?: string;
  readonly popover?: string;
  readonly card?: string;
  readonly header?: string;
  readonly title?: string;
  readonly close?: string;
  readonly body?: string;
  readonly footer?: string;
  readonly progress?: string;
  readonly back?: string;
  readonly next?: string;
  readonly skip?: string;
}
export interface ProductTourProps<Context> {
  /** The controller from `useTour`; nothing renders while it is not running. */
  readonly tour: TourController<Context>;
  /**
   * Whether to dim the page with a hole over the target.
   * @default true
   */
  readonly spotlight?: boolean;
  /**
   * How progress is drawn in the footer.
   * @default "dots"
   */
  readonly progress?: TourProgressVariant;
  /** Overrides for the built-in texts. */
  readonly messages?: Partial<TourMessages>;
  /** Replace the card's inside; the `Tour.*` parts are the building blocks. */
  readonly renderCard?: (tour: TourController<Context>) => ReactNode;
  /** Something above the card's text (an image, a video, an illustration); `null` for none. */
  readonly media?: (tour: TourController<Context>) => ReactNode;
  /** Class for the popover surface. */
  readonly className?: string;
  /** A class per part of the preset. */
  readonly classNames?: ProductTourClassNames;
}
/**
 * The ready-made tour: spotlight + popover card with title, body, progress, Back / Next / Skip and ×.
 * Built only from the public `Tour.*` parts; the gallery's "Compose your own" example is this tree.
 */
export declare function ProductTour<Context>({ tour, spotlight, progress, messages, renderCard, media, className, classNames: cx }: ProductTourProps<Context>): import("react/jsx-runtime").JSX.Element | null;
//#endregion
export {};