import { SeenSet } from "../react/seen.js";
import "../react/index.js";
import { TourMessages } from "./messages.js";
import { ComponentProps, ReactNode } from "react";
import { AnchorTarget, PopoverAlign, PopoverSide } from "@kitora/overlay";
//#region src/ui/beacon.d.ts
/** The colours a beacon's dot can take. */
export declare const BEACON_TONES: readonly ["primary", "info", "success", "warning", "danger"];
/** A beacon's colour: one of `BEACON_TONES`. */
export type BeaconTone = (typeof BEACON_TONES)[number];
export interface BeaconProps extends ComponentProps<"button"> {
  /**
   * Colour of the dot.
   * @default "primary"
   */
  readonly tone?: BeaconTone;
  /**
   * Whether to stop the pulse (reduced motion always stops it).
   * @default false
   */
  readonly still?: boolean;
}
/** A pulsing dot. A real button, so it is focusable and needs an `aria-label`. */
export declare function Beacon({ tone, still, className, type, ...props }: BeaconProps): import("react/jsx-runtime").JSX.Element;
/** A class per piece of a tip card (hotspot and coach mark popovers). */
export interface TipCardClassNames {
  readonly root?: string;
  readonly title?: string;
  readonly body?: string;
  readonly actions?: string;
}
interface TipBodyProps {
  /** Heading of the tip. */
  readonly title: ReactNode;
  /** Longer text under the heading. */
  readonly body?: ReactNode;
  /** The action row's content, usually the "Got it" button. */
  readonly action: ReactNode;
  /** An image or video shown above the heading. */
  readonly media?: ReactNode;
  /** A class per piece of the card. */
  readonly classNames?: TipCardClassNames;
}
/** The inside of a hotspot or coach mark popover. */
export declare function TipCard({ title, body, action, media, classNames: cx }: TipBodyProps): import("react/jsx-runtime").JSX.Element;
interface TipProps {
  /** Seen-set id; also the popover's name. */
  readonly id: string;
  /** Heading of the tip; a string one also names the beacon's `aria-label`. */
  readonly title: ReactNode;
  /** Longer text under the heading. */
  readonly body?: ReactNode;
  /** An image or video shown above the heading. */
  readonly media?: ReactNode;
  /**
   * Side of the anchor the tip opens on.
   * @default "bottom"
   */
  readonly side?: PopoverSide;
  /**
   * How the tip lines up along its side; `CoachMark` lines up at `"start"` when left out.
   * @default "center"
   */
  readonly align?: PopoverAlign;
  /** Where "Got it" is remembered. Without one the tip comes back on every load. */
  readonly seen?: SeenSet;
  /** Overrides for the built-in texts ("Got it", the beacon's label). */
  readonly messages?: Partial<TourMessages>;
  /** Class for the popover surface. */
  readonly className?: string;
  /** A class per piece of the tip card. */
  readonly classNames?: TipCardClassNames;
  /** Replace the tip's inside; `done` retires it the way "Got it" does. */
  readonly renderTip?: (done: () => void) => ReactNode;
  /** Called when the user retires the tip with "Got it" (or `done` from `renderTip`). */
  readonly onDismiss?: () => void;
}
export interface HotspotProps extends TipProps {
  /** Whether the tip is open, owned by the host; leave out to let the hotspot own it. */
  readonly open?: boolean;
  /**
   * Whether the tip starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the tip opens or closes, with the new open state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Colour of the beacon; the beacon's own default applies when left out. */
  readonly tone?: BeaconTone;
  /** Class for the beacon button. */
  readonly beaconClassName?: string;
}
/** A beacon that opens a tip. Gone once the user presses "Got it" (and stays gone with `seen`). */
export declare function Hotspot({ id, title, body, media, side, align, seen, tone, messages, className, classNames, renderTip, beaconClassName, onDismiss, open: controlledOpen, defaultOpen, onOpenChange }: HotspotProps): import("react/jsx-runtime").JSX.Element | null;
export interface CoachMarkProps extends TipProps {
  /** The element to point at: anything the overlay kit anchors to, or a tour target key (`data-tour`). */
  readonly anchor: AnchorTarget | string;
  /**
   * Whether the coach mark may show; set false to hold it back (another coach mark is showing, the page is busy).
   * @default true
   */
  readonly active?: boolean;
}
/** A tip that opens by itself next to `anchor` until the user presses "Got it". */
export declare function CoachMark({ id, anchor, title, body, media, side, align, seen, active, messages, className, classNames, renderTip, onDismiss }: CoachMarkProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};