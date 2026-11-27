import { MapRootProps } from "../react/map-root.js";
import { MapPopupProps } from "../react/parts.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/map-view.d.ts
/** Tailwind for the engine's own chrome (attribution, canvas focus ring), so it matches light and dark. */
export declare const MAP_CHROME_CLASS: string;
export interface MapViewProps extends MapRootProps {
  /**
   * Whether to show the zoom / north buttons.
   * @default true
   */
  readonly controls?: boolean;
}
/** The ready-made map: `MapRoot` + `MapControls` + a loading state, themed for light and dark. */
export declare function MapView({ controls, className, children, fallback, ...root }: MapViewProps): import("react/jsx-runtime").JSX.Element;
/** Per-piece classes of `MapControls`. */
export interface MapControlsClassNames {
  readonly root?: string;
  readonly button?: string;
}
export interface MapControlsProps {
  /**
   * Which buttons, in order; all three by default.
   * @default ["zoom-in", "zoom-out", "reset-north"]
   */
  readonly buttons?: readonly MapControlButton[];
  /** Extra controls appended to the stack (a locate-me button, a layer switch). */
  readonly extra?: ReactNode;
  /** Class names on the button stack. */
  readonly className?: string;
  /** Class names per piece (root, button). */
  readonly classNames?: MapControlsClassNames;
}
/** The built-in control buttons. */
export type MapControlButton = "zoom-in" | "zoom-out" | "reset-north";
/** Zoom in / out and reset north, stacked like a native map control. Built on `useMapActions`. */
export declare function MapControls({ buttons, extra, className, classNames }: MapControlsProps): import("react/jsx-runtime").JSX.Element;
/** Pin colours. Fixed palette entries rather than theme tokens: pins sit on a basemap, not on the page. */
export type PinTone = "primary" | "neutral" | "success" | "warning" | "danger" | "violet";
export interface MapPinProps {
  /**
   * The pin's colour.
   * @default "primary"
   */
  readonly tone?: PinTone;
  /** Accessible name; when `onClick` is set the pin is a button with this label. */
  readonly label: string;
  /**
   * Whether the pin is selected: it grows, lifts and reports `aria-pressed`.
   * @default false
   */
  readonly selected?: boolean;
  /** Called when the pin is clicked; setting it makes the pin a button. */
  readonly onClick?: () => void;
  /** Called when the pointer or focus enters or leaves a clickable pin, with `true` on enter. */
  readonly onHover?: (hovering: boolean) => void;
  /** Short content inside the head: an index number, an emoji, an icon. */
  readonly children?: ReactNode;
  /** Class names on the pin element. */
  readonly className?: string;
}
/** A teardrop pin (tip at the bottom, so use the marker's default `bottom` anchor). Grows and lifts when selected. */
export declare function MapPin({ tone, label, selected, onClick, onHover, children, className }: MapPinProps): import("react/jsx-runtime").JSX.Element;
/** Bubble diameter in px: grows with the log of the count so 5 and 500 both read. */
export declare function clusterSize(count: number): number;
/** A counted cluster bubble; clicking zooms in (pass the cluster render context's `expand`). */
export declare function ClusterBubble({ count, onClick, tone, className }: {
  /** How many items the bubble stands for; shown inside and sizes the bubble. */
  readonly count: number;
  /** Called when the bubble is clicked; pass the cluster render context's `expand`. */
  readonly onClick?: () => void;
  /**
   * The bubble's colour.
   * @default "primary"
   */
  readonly tone?: PinTone;
  /** Class names on the bubble button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Per-piece classes of `MapPopupCard`. */
export interface MapPopupCardClassNames {
  readonly root?: string;
  readonly title?: string;
  readonly close?: string;
  readonly body?: string;
}
export interface MapPopupCardProps extends Omit<MapPopupProps, "children" | "label"> {
  /** The card's heading; also the popup's accessible name. */
  readonly title: string;
  /** The card's body. */
  readonly children?: ReactNode;
  /** Class names per piece (root, title, close button, body). */
  readonly classNames?: MapPopupCardClassNames;
}
/** A compact card popup with a title and a close button, built on `MapPopup` (the overlay kit supplies the panel chrome; `className` / `classNames.root` merge over it). */
export declare function MapPopupCard({ title, children, className, classNames, onClose, ...popup }: MapPopupCardProps): import("react/jsx-runtime").JSX.Element;
//#endregion