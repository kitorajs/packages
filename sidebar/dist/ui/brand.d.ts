import { MouseEvent, ReactNode } from "react";
//#region src/ui/brand.d.ts
/** A logo given as an image: `srcDark` is shown instead under a dark colour scheme (`.dark` on an ancestor). */
export interface SidebarBrandImage {
  /** The image's address. */
  readonly src: string;
  /** The image for a dark colour scheme. @default src */
  readonly srcDark?: string;
  /** Alternative text; the product's name is already said beside it, so the default is empty. @default "" */
  readonly alt?: string;
}
/** The props `renderLink` receives: spread them on the router's link. */
export interface SidebarBrandLinkProps {
  /** The brand's `href`, home. */
  readonly href: string;
  /** The row's classes (size, padding, hover surface, focus ring). */
  readonly className: string;
  /** The logo and the name (in the rail, the logo alone). */
  readonly children: ReactNode;
  /** The product's name, set in the rail where the logo stands alone. */
  readonly "aria-label"?: string;
  /** Marks the brand row for styles and tests. */
  readonly "data-sidebar-brand": "";
  /** Calls `onNavigate`, when it is set. */
  readonly onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}
/** The parts of `SidebarBrand` that take their own classes. */
export type SidebarBrandPart = "root" | "logo" | "name" | "badge" | "trailing";
export interface SidebarBrandProps {
  /** The product's name: shown beside the logo in the panel and the sheet, and the brand's accessible name in the rail. */
  readonly name: string;
  /** The product's logo: any node (an inline SVG), or an image with an optional dark variant. */
  readonly logo?: ReactNode | SidebarBrandImage;
  /** Makes the brand a link (usually home). */
  readonly href?: string;
  /** Called on a press of the link (route client-side and `preventDefault`). */
  readonly onNavigate?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Draws the link through the app's router. @default a plain `<a>` */
  readonly renderLink?: (props: SidebarBrandLinkProps) => ReactNode;
  /** After the name: an environment tag or a plan ("Beta", "Staging"); hidden in the rail. */
  readonly badge?: ReactNode;
  /** At the row's far end, outside the link: an action (the sidebar toggle, a compose button); hidden in the rail. */
  readonly trailing?: ReactNode;
  /** Extra classes on the row. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: Partial<Record<SidebarBrandPart, string>>;
}
/**
 * The logo box: 20 px in the panel, 24 px in the rail and on a touch-sized row (`--sb-brand-logo`, set by the
 * sidebar's densities), any node or an image with a dark variant.
 */
declare function BrandLogo({ logo, className }: {
  readonly logo: SidebarBrandProps["logo"];
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The product's name, cut with the nav rows' rule (one line, the whole name in Kitora's tooltip while cut). */
declare function BrandName({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A small tag after the name, in the sidebar's muted tone. */
declare function BrandBadge({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The product's logo and name for the sidebar's `header` slot; see the file header. */
declare function SidebarBrandRoot({ name, logo, href, onNavigate, renderLink, badge, trailing, className, classNames }: SidebarBrandProps): import("react/jsx-runtime").JSX.Element;
/** The brand row, and its parts for a header an app composes itself. */
export declare const SidebarBrand: typeof SidebarBrandRoot & {
  Logo: typeof BrandLogo;
  Name: typeof BrandName;
  Badge: typeof BrandBadge;
};
//#endregion
export {};