import { TocNode } from "../core/toc.js";
import { TableOfContentsOptions } from "../react/toc.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/table-of-contents.d.ts
/** The parts a `classNames` map can style. */
export interface TableOfContentsClassNames {
  readonly root?: string;
  readonly title?: string;
  readonly list?: string;
  readonly item?: string;
  readonly link?: string;
}
export interface TableOfContentsProps extends TableOfContentsOptions {
  /** Visible heading above the list, which also names the nav; `null` hides it (then pass `aria-label`). @default "On this page" */
  readonly title?: ReactNode;
  /** The nav's name when there is no visible title. */
  readonly "aria-label"?: string;
  /** Whether to keep the list in view while the page scrolls (`position: sticky`). @default false */
  readonly sticky?: boolean;
  /** Distance from the top of the scroll area when sticky, in px. @default 16 */
  readonly stickyTop?: number;
  /** Draws a link's text; default the heading's label. */
  readonly renderLabel?: (node: TocNode, active: boolean) => ReactNode;
  /** Extra classes on the nav. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: TableOfContentsClassNames;
}
/** See the file header. */
export declare function TableOfContents({ title, "aria-label": ariaLabel, sticky, stickyTop, renderLabel, className, classNames, ...options }: TableOfContentsProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion