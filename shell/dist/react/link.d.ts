import { MouseEvent, ReactNode } from "react";
//#region src/react/link.d.ts
/** What a part hands the link renderer. */
export interface ShellLinkProps {
  /** Where the link goes. */
  readonly href: string;
  /** The part's classes for the link. */
  readonly className?: string;
  /** The link's content. */
  readonly children: ReactNode;
  /** `page` on the link to the current location. */
  readonly "aria-current"?: "page";
  /** Set by parts that mark state on their links (`data-current`). */
  readonly "data-current"?: "";
  /** Called when the link is clicked, with the click event (a part closing its drawer, for one). */
  readonly onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}
/** Draws one link from the props a part hands it: a plain `<a>` by default, a router's link in a host on a client router. */
export type RenderShellLink = (props: ShellLinkProps) => ReactNode;
/** The default renderer: a plain anchor. */
export declare const defaultRenderLink: RenderShellLink;
/** Provide a link renderer to every shell part below (AppShell does this from its `renderLink` prop). */
export declare function ShellLinkProvider({ renderLink, children }: {
  /** The renderer for links below; undefined keeps the one from further up. */
  readonly renderLink: RenderShellLink | undefined;
  /** The parts that draw links. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The link renderer in scope; a part's own `renderLink` prop overrides it. */
export declare function useShellLink(own?: RenderShellLink): RenderShellLink;
//#endregion