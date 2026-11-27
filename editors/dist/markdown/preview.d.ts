import { LinkPolicy } from "../core/adapters.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/markdown/preview.d.ts
/** Slots for the pieces of a rendered document; each answers the React node to draw. */
export interface MarkdownComponents {
  readonly code?: (props: {
    readonly code: string;
    readonly language: string | null;
  }) => ReactNode;
  /** `href` has passed the link policy already. */
  readonly link?: (props: {
    readonly href: string;
    readonly title: string | null;
    readonly children: ReactNode;
  }) => ReactNode;
  /** `src` has passed the link policy already. */
  readonly image?: (props: {
    readonly src: string;
    readonly alt: string;
    readonly title: string | null;
  }) => ReactNode;
  readonly heading?: (props: {
    readonly depth: number;
    readonly children: ReactNode;
  }) => ReactNode;
  /** Raw HTML in the source; default: shown as text, never injected. */
  readonly html?: (props: {
    readonly text: string;
  }) => ReactNode;
}
export interface MarkdownPreviewProps {
  /** The markdown source to render. */
  readonly markdown: string;
  /** Extra classes for the preview root. */
  readonly className?: string;
  /**
   * Shown when the markdown is empty.
   * @default "Nothing to preview"
   */
  readonly empty?: ReactNode;
  /**
   * What a link or image URL may become; by default the kit's scheme allowlist.
   * @default `safeHref`
   */
  readonly linkPolicy?: LinkPolicy;
  /**
   * Replace how pieces are drawn (code, link, image, heading, raw HTML); by default none are replaced (an empty map).
   * @default `NO_COMPONENTS`
   */
  readonly components?: MarkdownComponents;
}
/** Renders markdown with the kit's document typography. Safe for untrusted input. */
export declare function MarkdownPreview({ markdown, className, empty, linkPolicy, components }: MarkdownPreviewProps): import("react/jsx-runtime").JSX.Element;
//#endregion