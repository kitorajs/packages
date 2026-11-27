import { Presence } from "../core/vocabulary.js";
import { NavBadge, NavIcon } from "../core/model.js";
//#region src/ui/parts.d.ts
/** Puts the sidebar stylesheet in the document once; React dedupes it by `href`, on the server too. */
export declare function SidebarStyles(): import("react/jsx-runtime").JSX.Element;
/** The built-in glyphs, by name: lucide icons, as @kitora/ui draws its own. */
export declare const GLYPHS: {
  readonly chevron: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly plus: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly more: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly search: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly panel: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly external: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly updown: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly check: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly x: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly alert: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly star: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly clock: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
  readonly sliders: import("react").ForwardRefExoticComponent<Omit<import("lucide-react").LucideProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
};
/** Name of a built-in sidebar glyph (chevrons, check, star, clock and the rest). */
export type GlyphName = keyof typeof GLYPHS;
/** One of the sidebar's built-in lucide glyphs, hidden from screen readers; for chrome such as chevrons and checks. */
export declare function Glyph({ name, className, size }: {
  /** Which glyph to draw. */
  readonly name: GlyphName;
  /** Extra classes for the svg. */
  readonly className?: string;
  /**
   * Width and height, px.
   * @default 14
   */
  readonly size?: number;
}): import("react/jsx-runtime").JSX.Element;
/** Draws `NavIcon` data: a registry icon, an emoji, an initials tile or an image. */
export declare function NavIconView({ icon, color, size, className }: {
  /** The icon data; draws nothing when undefined. */
  readonly icon: NavIcon | undefined;
  /** Colour for a registry icon or an initials tile when the icon data names none. */
  readonly color?: string;
  /**
   * Width and height, px.
   * @default 16
   */
  readonly size?: number;
  /** Extra classes for the icon's element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** A row's badge: mention pill, count, status dot or short text (S43–S45). */
export declare function NavBadgeView({ badge, className }: {
  /** The badge data; draws nothing when undefined or empty. */
  readonly badge: NavBadge | undefined;
  /** Extra classes for the badge wrapper. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** A presence dot, positioned on the bottom corner of its parent (S46). */
export declare function PresenceDot({ presence, className }: {
  /** The presence the dot shows. */
  readonly presence: Presence;
  /** Extra classes for the dot. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The sidebar's filter-match look (S66), for `@kitora/ui`'s `Highlight` with `variant="none"` and this as
 * `markClassName`: a wash of the sidebar accent with the row's own weight and colour.
 */
export declare const SIDEBAR_MARK_CLASS = "rounded-[2px] bg-[color-mix(in_oklab,var(--sbc-accent)_28%,transparent)] text-inherit";
//#endregion