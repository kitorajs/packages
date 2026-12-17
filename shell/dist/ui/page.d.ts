import { RenderShellLink } from "../react/link.js";
import "../react/index.js";
import { MouseEvent, ReactNode } from "react";
import { TruncatedLines } from "@kitora/ui/truncate";
//#region src/ui/page.d.ts
/** Width caps for the page header and body. */
export declare const PAGE_WIDTHS: readonly ["full", "wide", "narrow"];
/** A width cap for the page header and body, one of {@link PAGE_WIDTHS}: `full` has none, `wide` is 72rem, `narrow` 48rem. */
export type PageWidth = (typeof PAGE_WIDTHS)[number];
interface PartProps {
  /** The part's content. */
  readonly children?: ReactNode;
  /** Extra classes on the part. */
  readonly className?: string;
}
/** The page's outer column: the header above the body, at least the full height of the main region. */
declare function PageRoot({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The bordered header block; `tabs` drops the bottom padding so the tab underline sits on the border. */
declare function PageHeader({ children, className, maxWidth, tabs }: PartProps & {
  /** Caps the width of the header's content. @default "full" */
  readonly maxWidth?: PageWidth;
  /** Whether a page-tab row ends the header (no bottom padding). @default false */
  readonly tabs?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The small line above the title: breadcrumbs or a label. */
declare function PageKicker({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The page heading's app-wide defaults, read from `UIDefaultsProvider`'s `pageHeading` key (@kitora/ui/defaults). */
export interface PageHeadingDefaults {
  /**
   * The narrowest the title's column gets beside the actions: a CSS length, or a number of pixels. When the actions would
   * leave the title less, they move to their own line under it and the title takes the whole row. @default "20rem"
   */
  readonly titleMinWidth?: string | number;
}
declare module "@kitora/ui/defaults" {
  interface UIDefaults {
    /** `PageHeading`, `ShellPage` and `SettingsSection.Header` (@kitora/shell): the title's minimum width beside the actions. */
    pageHeading?: PageHeadingDefaults;
  }
}
/**
 * The title row: title (and description) at the start, actions at the end. The rule is measured on the row itself, not
 * the screen, so a page in a narrow pane, a sheet or a split view behaves like one on a phone: the title keeps at least
 * `titleMinWidth` (default 20rem, or the whole row if narrower) beside the actions; when the actions would leave it less,
 * they wrap onto their own line under the title, at the start, and the title takes the whole row. Pure CSS (flex
 * wrapping), so it is right on the first paint and on the server.
 */
declare function PageHeading({ children, actions, className, titleMinWidth }: PartProps & {
  /** Buttons at the end of the title (under it when the row is too narrow for both). */
  readonly actions?: ReactNode;
  /**
   * The narrowest the title's column gets beside the actions: a CSS length (`"16rem"`, `"40%"`) or a number of pixels.
   * When the actions would leave the title less, they move under it. Unset, `UIDefaultsProvider pageHeading`'s, else
   * `"20rem"`. @default "20rem"
   */
  readonly titleMinWidth?: string | number;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The page's `h1`. It wraps by default (a record's name a person typed can be long, and the page is often the only place
 * it shows whole), breaking a name without spaces anywhere rather than running out of the row. `lines` cuts it instead:
 * 1 to one line with an ellipsis, 2 to 6 to that many lines, the whole title then in Kitora's tooltip on hover and
 * keyboard focus (`TruncatedText`).
 */
declare function PageTitle({ children, className, lines }: PartProps & {
  /** Cut the title to this many lines (1 to 6) with the whole text in a tooltip. Unset, the title wraps. */
  readonly lines?: TruncatedLines;
}): import("react/jsx-runtime").JSX.Element;
/** The muted line under the title. */
declare function PageDescription({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The page's content under the header, padded and width-capped; `flush` drops the padding and keeps the cap. */
declare function PageBody({ children, className, maxWidth, flush }: PartProps & {
  /** Caps the body's width. @default "full" */
  readonly maxWidth?: PageWidth;
  /** Whether the body drops its padding (a settings layout, a full-bleed table). It keeps the width cap, so a capped page's flush body lines up with its header like any other page. @default false */
  readonly flush?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** One page tab. */
export interface PageTab {
  readonly id: string;
  readonly label: string;
  readonly href?: string;
  /** A count after the label (open issues, members). */
  readonly count?: number;
}
/** The page-tab row: a `<nav>` of tab links that scrolls sideways when it does not fit. */
declare function TabsRoot({ children, className, label }: PartProps & {
  /** The nav landmark's accessible name. @default "Page sections" */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** One page-tab link, underlined and `aria-current` when current, with its count after the label. */
declare function TabLink({ tab, current, onSelect, renderLink, className, countClassName }: {
  /** The tab to draw. */
  readonly tab: PageTab;
  /** Whether this is the current sub-page. */
  readonly current: boolean;
  /** Called when the link is clicked, with the click event. */
  readonly onSelect?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Draws the link; default the shell's renderer. */
  readonly renderLink?: RenderShellLink;
  /** Extra classes on the link. */
  readonly className?: string;
  /** Extra classes on the count. */
  readonly countClassName?: string;
}): ReactNode;
/** The page compound parts (`Tabs` and `Tab` are the page-tab row). */
export declare const Page: {
  readonly Root: typeof PageRoot;
  readonly Header: typeof PageHeader;
  readonly Kicker: typeof PageKicker;
  readonly Heading: typeof PageHeading;
  readonly Title: typeof PageTitle;
  readonly Description: typeof PageDescription;
  readonly Body: typeof PageBody;
  readonly Tabs: typeof TabsRoot;
  readonly Tab: typeof TabLink;
};
export interface PageTabsProps {
  /** The sub-pages, in order. */
  readonly tabs: readonly PageTab[];
  /** Controlled current tab id. */
  readonly active?: string;
  /** Uncontrolled start; default the first tab. */
  readonly defaultActive?: string;
  /** Called on a click; call `preventDefault` to route client-side. In uncontrolled mode the tab also becomes current. */
  readonly onSelect?: (tab: PageTab, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Draws each link; default the shell's renderer (a plain `<a>`). */
  readonly renderLink?: RenderShellLink;
  /** The nav landmark's accessible name; unset, `Page.Tabs` names it "Page sections". */
  readonly label?: string;
  /** Extra classes on the row. */
  readonly className?: string;
  /** Extra classes on the row, each tab and each count. @default {} */
  readonly classNames?: Partial<Record<"root" | "tab" | "count", string>>;
}
/** A row of sub-page links with an underline on the current one; scrolls sideways when it does not fit. */
export declare function PageTabs({ tabs, active, defaultActive, onSelect, renderLink, label, className, classNames }: PageTabsProps): import("react/jsx-runtime").JSX.Element;
export interface ShellPageProps {
  /** The page's `h1`. */
  readonly title: ReactNode;
  /** Above the title: breadcrumbs or a small label. */
  readonly kicker?: ReactNode;
  /** A muted line under the title. */
  readonly description?: ReactNode;
  /**
   * Cut the title to this many lines (1 to 6), the whole title then in Kitora's tooltip on hover and keyboard focus.
   * Unset, the title wraps onto as many lines as it needs. @default undefined
   */
  readonly titleLines?: TruncatedLines;
  /** Buttons at the end of the title (under it when the header is too narrow for both). */
  readonly actions?: ReactNode;
  /**
   * The narrowest the title's column gets beside the actions (a CSS length or pixels); when the actions would leave it
   * less, they move under the title. Unset, `UIDefaultsProvider pageHeading`'s, else `"20rem"`. @default "20rem"
   */
  readonly titleMinWidth?: string | number;
  /** `PageTabs` under the title. */
  readonly tabs?: ReactNode;
  /** The page body. */
  readonly children?: ReactNode;
  /** Constrain the page width (a settings or document page). @default "full" */
  readonly maxWidth?: PageWidth;
  /** Whether the body has no padding (a settings layout, a full-bleed table); the width cap stays. @default false */
  readonly flush?: boolean;
  /** Extra classes on the page. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: Partial<Record<"root" | "header" | "kicker" | "title" | "description" | "body", string>>;
}
/** The preset page: header and body. The title is the page's `h1`. */
export declare function ShellPage({ title, kicker, description, titleLines, titleMinWidth, actions, tabs, children, maxWidth, flush, className, classNames }: ShellPageProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};