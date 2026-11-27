import { useRender } from "@kitora/primitives/react";
import * as React from "react";
//#region src/hero.d.ts
type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
/** The small line above the title (a `KickerChip`, a label). */
export declare function HeroKicker({ className, ...props }: React.ComponentProps<'div'>): import("react/jsx-runtime").JSX.Element;
/** The headline; an `<h1>` unless `render` gives another element (`render={<h2 />}`). */
export declare function HeroTitle({ className, render, ...props }: useRender.ComponentProps<'h1'>): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** The subhead under the title. */
export declare function HeroDescription({ className, ...props }: React.ComponentProps<'p'>): import("react/jsx-runtime").JSX.Element;
/** The calls to action, centred or at the start with the hero. */
export declare function HeroActions({ className, ...props }: React.ComponentProps<'div'>): import("react/jsx-runtime").JSX.Element;
export interface HeroProps extends Omit<React.ComponentProps<'section'>, 'title'> {
  /** A small line above the headline (a `KickerChip`, a version or an announcement). */
  kicker?: React.ReactNode;
  /** The headline; leave it out and pass the parts as children to compose your own. */
  title?: React.ReactNode;
  /** The paragraph under the headline. */
  subtitle?: React.ReactNode;
  /** The calls to action under the subtitle (one or two buttons). */
  actions?: React.ReactNode;
  /** The title's heading level. @default "h1" */
  titleAs?: HeadingTag;
  /** Text alignment. @default "center" */
  align?: 'center' | 'start';
  /** An image or mock-up beside the text: two columns from `md`, stacked below it. */
  media?: React.ReactNode;
}
/**
 * Centered hero — kicker chip + huge headline + subhead + dual CTA.
 * Drop into a dark or light background. Composes with bg-grid + mask-radial.
 * A preset over the parts above; children replace the four content props.
 */
export declare function Hero({ kicker, title, subtitle, actions, titleAs, align, media, className, children, ...props }: HeroProps): import("react/jsx-runtime").JSX.Element;
/**
 * Pulsing-dot pill for kicker — version chips, status announcements.
 */
export declare function KickerChip({ children, href, className }: {
  /** The chip's text. */
  children: React.ReactNode;
  /** Makes the chip a link to this URL. */
  href?: string;
  /** Classes for the chip. */
  className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Background dot grid with radial mask. Sit absolutely behind hero content.
 *   <Hero className="...">
 *     ...
 *   </Hero>
 *   <BackgroundGrid />
 */
export declare function BackgroundGrid({ className }: {
  /** Classes for the grid layer (its opacity, a different mask). */
  className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};