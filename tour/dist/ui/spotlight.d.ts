//#region src/ui/spotlight.d.ts
/** One step under the overlay band, so the tour popover (an overlay entry) always paints above the dim. */
export declare const SPOTLIGHT_Z_INDEX: string;
export interface TourSpotlightProps {
  /** The element to cut out; null dims the whole page (a centred step). */
  readonly target: Element | null;
  /**
   * Gap between the target's edge and the hole's edge, px.
   * @default 6
   */
  readonly padding?: number;
  /**
   * Corner radius of the hole, px.
   * @default 8
   */
  readonly radius?: number;
  /**
   * Whether clicks reach the target through the hole.
   * @default false
   */
  readonly interactive?: boolean;
  /** Called when the user clicks the dimmed area. */
  readonly onBackdropClick?: () => void;
  /** Class for the SVG layer. */
  readonly className?: string;
  /** A class for the dim area (`backdrop`) and for the ring around the hole (`ring`). */
  readonly classNames?: {
    readonly backdrop?: string;
    readonly ring?: string;
  };
}
/** The dimmed page with a rounded hole over `target`, portalled just under the overlay band so the tour card paints above it. */
export declare function TourSpotlight({ target, padding, radius, interactive, onBackdropClick, className, classNames }: TourSpotlightProps): import("react").ReactPortal | null;
//#endregion