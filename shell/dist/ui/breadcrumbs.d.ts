import { Crumb, CrumbSource } from "../core/breadcrumbs.js";
import { RenderShellLink } from "../react/link.js";
import "../react/index.js";
import { MouseEvent, ReactNode } from "react";
//#region src/ui/breadcrumbs.d.ts
interface PartProps {
  /** The part's content. */
  readonly children?: ReactNode;
  /** Extra classes on the part. */
  readonly className?: string;
}
/** The trail's root: a `<nav>` landmark around the ordered list of steps. */
declare function CrumbsRoot({ children, className, listClassName, label }: PartProps & {
  /** Extra classes on the inner `<ol>`. */
  readonly listClassName?: string;
  /** The nav landmark's accessible name. @default "Breadcrumb" */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** One step of the trail, a list item holding a `Breadcrumbs.Link` or `Breadcrumbs.Page`. */
declare function CrumbsItem({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** A step that is a page: drawn through the link renderer in scope (or `renderLink`). */
declare function CrumbsLink({ href, children, className, onClick, renderLink }: PartProps & {
  /** Where the step links to. */
  readonly href: string;
  /** Called when the link is clicked, with the click event. */
  readonly onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Draws the link; default the shell's renderer. */
  readonly renderLink?: RenderShellLink;
}): ReactNode;
/** The current page, or a step that is not a page (`current` false). */
declare function CrumbsPage({ children, className, current }: PartProps & {
  /** Whether this is the current page (`aria-current="page"`); false for a step that is not a page. @default true */
  readonly current?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The divider between two steps, hidden from assistive tech; a chevron unless `children` replaces it. */
declare function CrumbsSeparator({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The hidden middle of a long trail, behind a menu. */
declare function CrumbsEllipsis({ hidden, onNavigate, className }: {
  /** The folded steps, listed in the menu; those without an `href` are disabled. */
  readonly hidden: readonly Crumb[];
  /** Called when a folded step with an `href` is chosen, with the crumb and the event. */
  readonly onNavigate?: (crumb: Crumb, event: MouseEvent<HTMLElement>) => void;
  /** Extra classes on the menu trigger. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The breadcrumb compound parts. */
export declare const Breadcrumbs: {
  readonly Root: typeof CrumbsRoot;
  readonly Item: typeof CrumbsItem;
  readonly Link: typeof CrumbsLink;
  readonly Page: typeof CrumbsPage;
  readonly Separator: typeof CrumbsSeparator;
  readonly Ellipsis: typeof CrumbsEllipsis;
};
/** The parts of `ShellBreadcrumbs` that `classNames` can style. */
export type ShellBreadcrumbsPart = "root" | "list" | "item" | "link" | "page" | "separator" | "ellipsis";
export interface ShellBreadcrumbsProps {
  /** The trail; or pass `source`. */
  readonly items?: readonly Crumb[];
  /** Derive the trail for the shell's location (or `location`) from this source. */
  readonly source?: CrumbSource;
  /** The location to derive the trail for; default the shell's location. */
  readonly location?: string;
  /** Visible steps on wide screens before the middle folds into an ellipsis; phones show only the current page. @default 4 */
  readonly max?: number;
  /** Called for a crumb with an href; call `preventDefault` to route client-side. */
  readonly onNavigate?: (crumb: Crumb, event: MouseEvent<HTMLElement>) => void;
  /** Draws each link; default the shell's renderer. */
  readonly renderLink?: RenderShellLink;
  /** Replaces the chevron between steps. */
  readonly separator?: ReactNode;
  /** Extra classes on the nav. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: Partial<Record<ShellBreadcrumbsPart, string>>;
}
/** A breadcrumb trail; the last step is the current page (`aria-current="page"`). */
export declare function ShellBreadcrumbs({ items, source, location, max, onNavigate, renderLink, separator, className, classNames }: ShellBreadcrumbsProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
export {};