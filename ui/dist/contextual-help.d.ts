import { PositionerPassthrough } from "./utils.js";
import { Popover } from "@kitora/primitives/react";
import * as React from "react";
//#region src/contextual-help.d.ts
/** Every word ContextualHelp shows or announces (English defaults). Pass any subset through `labels`. */
export declare const CONTEXTUAL_HELP_LABELS: {
  /** Read after an external link's text (visually hidden). */
  readonly opensInNewTab: "(opens in a new tab)";
  /** The close button's accessible name (`closeButton`). */
  readonly close: "Close";
  /** Announced while content loaded on first open is on its way. */
  readonly loading: "Loading…";
};
/** ContextualHelp's words, one per key of {@link CONTEXTUAL_HELP_LABELS}. */
export type ContextualHelpLabels = { [K in keyof typeof CONTEXTUAL_HELP_LABELS]: string; };
/** One titled block of the panel ("What it is for", "Example", "Cannot be changed later"). */
export interface ContextualHelpSectionData {
  /** The block's small uppercase heading. */
  readonly title: React.ReactNode;
  /** The block's content. */
  readonly body: React.ReactNode;
}
/** One "Read more" link at the end of the panel. */
export interface ContextualHelpLinkData {
  /** The link text. */
  readonly label: React.ReactNode;
  /** Where it goes. */
  readonly href: string;
  /**
   * Open in a new tab, with an external-link icon, "(opens in a new tab)" for screen readers and `rel="noreferrer"`.
   * @default true for an absolute `http(s)://` address, false for a path on this site
   */
  readonly external?: boolean;
}
/** The trigger sizes: the square icon sizes of `Button`. */
export declare const CONTEXTUAL_HELP_SIZES: readonly ["xs", "sm", "md", "lg"];
/** One of {@link CONTEXTUAL_HELP_SIZES}. */
export type ContextualHelpSize = (typeof CONTEXTUAL_HELP_SIZES)[number];
/** Default panel width: about 20rem. */
export declare const CONTEXTUAL_HELP_WIDTH = "20rem";
/** Default panel height limit, before it scrolls inside itself. */
export declare const CONTEXTUAL_HELP_MAX_HEIGHT = "28rem";
/** Classes per part of the short form. */
export interface ContextualHelpClassNames {
  trigger?: string;
  panel?: string;
  title?: string;
  body?: string;
  section?: string;
  sectionTitle?: string;
  sectionBody?: string;
  links?: string;
  link?: string;
  footer?: string;
  close?: string;
}
/** Whether a link opens in a new tab: its own `external`, else an absolute http(s) address. */
export declare function isExternalHelpLink(link: Pick<ContextualHelpLinkData, "href" | "external">): boolean;
export type ContextualHelpRootProps = Omit<Popover.Root.Props, "modal" | "open" | "defaultOpen" | "onOpenChange"> & {
  /** Whether the panel is open (controlled). */
  open?: boolean;
  /** Whether the panel starts open (uncontrolled). @default false */
  defaultOpen?: boolean;
  /** Called when the panel opens or closes, with the primitives' event details. */
  onOpenChange?: (open: boolean, details?: Popover.Root.ChangeEventDetails) => void;
  /** Translations of the words the parts announce (default {@link CONTEXTUAL_HELP_LABELS}). */
  labels?: Partial<ContextualHelpLabels>;
};
/** The root: holds the open state (controlled or not) and the words; a non-modal popover. */
declare function ContextualHelpRoot({ open: openProp, defaultOpen, onOpenChange, labels, children, ...rest }: ContextualHelpRootProps): import("react/jsx-runtime").JSX.Element;
export interface ContextualHelpTriggerProps extends Omit<Popover.Trigger.Props, "render" | "children"> {
  /**
   * The accessible name. Required for the default icon button ("About Bucket"); a custom `render` element with its own
   * text ("What is this?") is named by that text, and `label` is then left off it.
   */
  label?: string;
  /** The default button's icon. @default a question mark in a circle */
  icon?: React.ReactNode;
  /** The default button's size, one of the square icon sizes of `Button`. @default "xs" */
  size?: ContextualHelpSize;
  /** Your own trigger element instead of the "?" button (an "i" icon, a text link, a badge); the trigger's props are merged onto it. */
  render?: React.ReactElement;
  /** Also open on pointer hover and on keyboard focus, like a tooltip; a click, Enter or Space still opens it and Escape closes it. @default false */
  openOnHover?: boolean;
  /** With `openOnHover`: ms the pointer rests before it opens. @default 300 */
  delay?: number;
  /** With `openOnHover`: ms before it closes once the pointer leaves. @default 0 */
  closeDelay?: number;
  /** The content of a custom `render` element (its text, its icon). */
  children?: React.ReactNode;
}
/** The button that opens the panel: the "?" icon button, or your own element through `render`. */
declare function ContextualHelpTrigger(props: ContextualHelpTriggerProps): import("react/jsx-runtime").JSX.Element;
export type ContextualHelpPanelProps = Omit<Popover.Popup.Props, "children"> & Pick<Popover.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & PositionerPassthrough<Popover.Positioner.Props> & Pick<Popover.Portal.Props, "container"> & {
  /** The panel's width (a number is px); never wider than the viewport minus a 1rem gutter each side. @default "20rem" */
  width?: number | string;
  /** The panel's height limit before it scrolls inside itself (a number is px); also kept inside the room on screen. @default "28rem" */
  maxHeight?: number | string;
  /** Draw an arrow pointing at the trigger. @default false */
  arrow?: boolean;
  /** Draw a close button in the panel's top end corner. @default false */
  closeButton?: boolean;
  /** The content; a function is called only once the panel opens (content built or loaded on first open). */
  children?: React.ReactNode | (() => React.ReactNode);
  /** Classes on the close button. */
  closeClassName?: string;
  /**
   * Where focus goes when the panel opens. By default the panel itself, which its title names: the panel opens at its
   * top (a panel taller than its room would otherwise scroll down to its first link and cut its title off), a screen
   * reader reads the title, and Tab moves on to the close button and the links. `true` is the popover's default (the
   * first of those when it shows without scrolling the panel, else the panel), `false` leaves focus on the trigger, a ref
   * or a function picks an element (as on `Popover`).
   * @default the panel
   */
  initialFocus?: Popover.Popup.Props["initialFocus"];
};
/** The loading state: skeleton lines, announced once. */
declare function ContextualHelpLoading(): import("react/jsx-runtime").JSX.Element;
/** The panel: the popover panel with the help's width, height limit, placement and the optional arrow and close button. */
declare function ContextualHelpPanel(props: ContextualHelpPanelProps): import("react/jsx-runtime").JSX.Element;
/** The panel's heading; it names the panel (`aria-labelledby`). */
declare function ContextualHelpTitle({ className, ...props }: Popover.Title.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The panel's body: any content (text, a table of terms, an image, code). A lazy child (`React.lazy`) shows `fallback` until
 * it arrives, while the title above stays, so the panel keeps its name.
 */
declare function ContextualHelpBody({ className, fallback, children, ...props }: React.ComponentProps<"div"> & {
  /** Shown while a lazy child loads. @default a few skeleton lines, announced as loading */
  fallback?: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** A titled block: a small uppercase heading over its content. */
declare function ContextualHelpSection({ title, className, titleClassName, bodyClassName, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & {
  /** The block's heading. */
  title: React.ReactNode;
  /** Classes on the heading. */
  titleClassName?: string;
  /** Classes on the content. */
  bodyClassName?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The list of links at the end of the panel. */
declare function ContextualHelpLinks({ className, ...props }: React.ComponentProps<"ul">): import("react/jsx-runtime").JSX.Element;
/** One link (put it in `ContextualHelpLinks`); an external one opens in a new tab with `rel="noreferrer"` and says so. */
declare function ContextualHelpLink({ href, external, className, children, ...props }: React.ComponentProps<"a"> & {
  /** Where it goes. */
  href: string;
  /** Open in a new tab. @default true for an absolute `http(s)://` address */
  external?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A row at the end of the panel for actions (a button that opens a guide, "Don't show again"). */
declare function ContextualHelpFooter({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** A button that closes the panel (`render` your own element). */
declare function ContextualHelpClose(props: Popover.Close.Props): import("react/jsx-runtime").JSX.Element;
export type ContextualHelpProps = Omit<ContextualHelpRootProps, "children"> & Pick<ContextualHelpTriggerProps, "icon" | "size" | "openOnHover" | "delay" | "closeDelay"> & Pick<ContextualHelpPanelProps, "side" | "align" | "sideOffset" | "alignOffset" | "width" | "maxHeight" | "arrow" | "closeButton" | "container" | "initialFocus"> & PositionerPassthrough<Popover.Positioner.Props> & {
  /** The trigger's accessible name ("About Bucket"); required for the default icon button. Pass a translated string. */
  label: string;
  /** The panel's heading; it names the panel. */
  title: React.ReactNode;
  /** The body: any node, or a function called on first open (content built or loaded only when someone asks). */
  children?: React.ReactNode | (() => React.ReactNode);
  /** Titled blocks after the body (data form; `renderSection` draws one yourself). */
  sections?: readonly ContextualHelpSectionData[];
  /** "Read more" links at the end (data form; `renderLink` draws one yourself). */
  links?: readonly ContextualHelpLinkData[];
  /** Shown while a lazy child of the body loads. @default a few skeleton lines, announced as loading */
  fallback?: React.ReactNode;
  /** Draw one section yourself; return the default `ContextualHelpSection` for the others. */
  renderSection?: (section: ContextualHelpSectionData, index: number) => React.ReactNode;
  /** Draw one link yourself (return a `ContextualHelpLink` or an `<li>`). */
  renderLink?: (link: ContextualHelpLinkData, index: number) => React.ReactNode;
  /** A row of actions at the end of the panel (`ContextualHelpFooter`). */
  footer?: React.ReactNode;
  /** Your own trigger element instead of the "?" button (an "i" icon, a text link, a badge). */
  trigger?: React.ReactElement;
  /** Classes per part. */
  classNames?: ContextualHelpClassNames;
  /** Classes on the trigger (same as `classNames.trigger`). */
  className?: string;
  /** Classes on the panel (same as `classNames.panel`). */
  contentClassName?: string;
};
/**
 * The `ContextualHelp` props an app sets once for every help below (`UIDefaultsProvider contextualHelp`, and the form kit's
 * `FieldConfigProvider helpProps`): every visual choice and every word, none of the content. `labels` and `classNames`
 * merge with the use's own.
 */
export type ContextualHelpDefaults = Partial<Pick<ContextualHelpProps, "icon" | "size" | "trigger" | "side" | "align" | "sideOffset" | "alignOffset" | "width" | "maxHeight" | "arrow" | "closeButton" | "container" | "openOnHover" | "delay" | "closeDelay" | "classNames" | "labels" | "fallback" | "renderSection" | "renderLink">>;
/**
 * A help button whose popover holds a title, a body, optional sections and links. Opens on click, Enter or Space (and on
 * hover and focus with `openOnHover`); closes on Escape and a press outside, focus back on the trigger. Non-modal. Use it for
 * an explanation that needs a heading, a list of terms or a link; for one short sentence use `Toggletip`, for a label on
 * hover a `Tooltip`. Built from the `ContextualHelp*` parts, which compose any other layout.
 */
declare function ContextualHelp(props: ContextualHelpProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { ContextualHelp, ContextualHelpBody, ContextualHelpClose, ContextualHelpFooter, ContextualHelpLink, ContextualHelpLinks, ContextualHelpLoading, ContextualHelpPanel, ContextualHelpRoot, ContextualHelpSection, ContextualHelpTitle, ContextualHelpTrigger };