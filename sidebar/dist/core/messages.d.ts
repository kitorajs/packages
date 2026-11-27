import { BadgeMessages } from "./badge.js";
//#region src/core/messages.d.ts
/** Every built-in string the sidebar shows or announces; pass a partial to the provider's `messages` prop to translate it. */
export interface SidebarMessages {
  /** Accessible name of the navigation landmark when the provider has no `label`. */
  readonly sidebar: string;
  readonly toggle: string;
  readonly search: string;
  readonly clearSearch: string;
  noResults(query: string): string;
  showMore(hidden: number): string;
  readonly showLess: string;
  readonly loading: string;
  readonly retry: string;
  /** The error row's text when the section gives none. */
  readonly loadFailed: string;
  readonly rename: string;
  moreActions(label: string): string;
  actionsFor(label: string): string;
  newIn(label: string): string;
  readonly customise: string;
  readonly sections: string;
  readonly workspaces: string;
  switchWorkspace(name: string): string;
  account(name: string): string;
  readonly collapsed: string;
  readonly expanded: string;
  moved(label: string, position: number, of: number): string;
  renamed(from: string, to: string): string;
  sectionHidden(label: string): string;
  sectionShown(label: string): string;
  readonly badge: BadgeMessages;
}
/** The English defaults that `resolveMessages` merges a partial over. */
export declare const DEFAULT_SIDEBAR_MESSAGES: SidebarMessages;
/** The defaults with `partial` on top (the badge messages merge one level deeper). */
export declare function resolveMessages(partial: Partial<SidebarMessages> | undefined): SidebarMessages;
//#endregion