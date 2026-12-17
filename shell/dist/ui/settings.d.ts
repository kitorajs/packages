import { RenderShellLink } from "../react/link.js";
import "../react/index.js";
import { ComponentProps, MouseEvent, ReactNode } from "react";
//#region src/ui/settings.d.ts
/** One link in the settings section nav. */
export interface SettingsSectionLink {
  /** The section's id; the link falls back to `#id` without an `href`. */
  readonly id: string;
  /** The link text. */
  readonly label: string;
  /** Where the link goes. */
  readonly href?: string;
  /** An icon before the label. */
  readonly icon?: ReactNode;
  /** Group heading ("Account", "Workspace"); consecutive links with the same group share it. */
  readonly group?: string;
}
interface PartProps {
  /** The part's content. */
  readonly children?: ReactNode;
  /** Extra classes on the part. */
  readonly className?: string;
}
/** The settings frame, a size container: the nav beside the body when wide, above it when narrow. */
declare function SettingsRoot({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The section nav: a vertical list of grouped links when wide, a sideways-scrolling row when narrow. */
declare function SettingsNav({ children, className, label }: PartProps & {
  /** The nav landmark's accessible name. @default "Settings" */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A group heading; shown only in the wide (vertical) nav. `first` drops the top gap. */
declare function SettingsGroup({ children, className, first }: PartProps & {
  /** Whether this is the nav's first group (no gap above it). @default false */
  readonly first?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** One section link in the nav, `aria-current` when current. */
declare function SettingsLink({ section, current, onClick, renderLink, className }: {
  /** The section to link to. */
  readonly section: SettingsSectionLink;
  /** Whether this is the current section. */
  readonly current: boolean;
  /** Called when the link is clicked, with the click event. */
  readonly onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Draws the link; default the shell's renderer. */
  readonly renderLink?: RenderShellLink;
  /** Extra classes on the link. */
  readonly className?: string;
}): ReactNode;
/** The scrolling settings body beside (or under) the nav; its content fills the width unless `className` caps it. */
declare function SettingsBody({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** Props of the {@link SettingsSection} preset. */
export interface SettingsSectionProps {
  /** The section's heading (an `h2`). */
  readonly title: ReactNode;
  /** A muted line under the heading. */
  readonly description?: ReactNode;
  /** The section's `SettingsRow`s. */
  readonly children: ReactNode;
  /** Extra classes on the section. */
  readonly className?: string;
}
/** A titled group of settings rows: the heading above a bordered, divided list of `SettingsRow`s. */
declare function SettingsSectionPreset({ title, description, children, className }: SettingsSectionProps): import("react/jsx-runtime").JSX.Element;
declare function SectionRoot({ className, ...props }: ComponentProps<"section">): import("react/jsx-runtime").JSX.Element;
/**
 * The header bar: its first child is the text (title and description), the rest its actions. Like the page heading, the
 * text keeps at least `titleMinWidth` (default 20rem, or the whole bar if narrower) beside the actions; when they would
 * leave it less, they wrap under it, at the start, and the text takes the whole bar.
 */
declare function SectionHeader({ className, style, titleMinWidth, ...props }: ComponentProps<"div"> & {
  /** The narrowest the text gets beside the actions (a CSS length or pixels). Unset, `UIDefaultsProvider pageHeading`'s, else `"20rem"`. @default "20rem" */
  readonly titleMinWidth?: string | number;
}): import("react/jsx-runtime").JSX.Element;
declare function SectionTitle({ className, children, ...props }: ComponentProps<"h2">): import("react/jsx-runtime").JSX.Element;
declare function SectionDescription({ className, ...props }: ComponentProps<"p">): import("react/jsx-runtime").JSX.Element;
declare function SectionBody({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
declare function SectionFooter({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/**
 * The settings section, the kit's one: `<SettingsSection title description>` is the preset (a
 * heading over a list of rows), and `SettingsSection.Root / Header / Title / Description / Body /
 * Footer` are the card parts for a section that is its own form (auth's settings panels use them).
 */
export declare const SettingsSection: typeof SettingsSectionPreset & {
  Root: typeof SectionRoot;
  Header: typeof SectionHeader;
  Title: typeof SectionTitle;
  Description: typeof SectionDescription;
  Body: typeof SectionBody;
  Footer: typeof SectionFooter;
};
/** One setting: label and help on the left, the control on the right; stacks on narrow widths. */
export declare function SettingsRow({ label, description, children, htmlFor, className }: {
  /** The setting's name, drawn as a `<label>`. */
  readonly label: ReactNode;
  /** Help text under the label. */
  readonly description?: ReactNode;
  /** The control. */
  readonly children: ReactNode;
  /** The control's id, so clicking the label focuses it. */
  readonly htmlFor?: string;
  /** Extra classes on the row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The settings compound parts. */
export declare const Settings: {
  readonly Root: typeof SettingsRoot;
  readonly Nav: typeof SettingsNav;
  readonly Group: typeof SettingsGroup;
  readonly Link: typeof SettingsLink;
  readonly Body: typeof SettingsBody;
  readonly Section: typeof SettingsSectionPreset & {
    Root: typeof SectionRoot;
    Header: typeof SectionHeader;
    Title: typeof SectionTitle;
    Description: typeof SectionDescription;
    Body: typeof SectionBody;
    Footer: typeof SectionFooter;
  };
  readonly Row: typeof SettingsRow;
};
export interface SettingsLayoutProps {
  /** The nav's links, in order; consecutive links with the same `group` share a heading. */
  readonly sections: readonly SettingsSectionLink[];
  /** Controlled current section id. */
  readonly active?: string;
  /** Uncontrolled start; default the first section. */
  readonly defaultActive?: string;
  /** Called on a click; call `preventDefault` to route client-side. In uncontrolled mode the section also becomes current. */
  readonly onSelect?: (section: SettingsSectionLink, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Draws each link; default the shell's renderer (a plain `<a>`). */
  readonly renderLink?: RenderShellLink;
  /** The nav landmark's accessible name; unset, `Settings.Nav` names it "Settings". */
  readonly label?: string;
  /** The settings body: usually `SettingsSection`s. */
  readonly children: ReactNode;
  /** Extra classes on the frame. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: Partial<Record<"root" | "nav" | "group" | "link" | "body", string>>;
}
/** The settings preset: a section nav beside the settings body that turns into a row above it when its own width is narrow. */
export declare function SettingsLayout({ sections, active, defaultActive, onSelect, renderLink, label, children, className, classNames }: SettingsLayoutProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};