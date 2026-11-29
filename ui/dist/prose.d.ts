import { useRender } from "@kitora/primitives/react";
import { VariantProps } from "class-variance-authority";
//#region src/prose.d.ts
/** The class string `Prose` draws, for a host that only takes a class (a ProseMirror root): `proseVariants({ size: "md" })`. */
declare const proseVariants: (props?: ({
  size?: "sm" | "md" | "lg" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
type ProseProps = useRender.ComponentProps<"div"> & VariantProps<typeof proseVariants>;
/**
 * Styles a tree of raw HTML (markdown output, rich text, CMS content): headings, paragraphs, links, lists and task
 * lists, blockquotes, inline code, `pre`, `kbd`, `hr`, images, figures and tables. `size` is `sm` (13px, the compact
 * default), `md` (14px) or `lg` (16px); `render` draws it as another element (`<article>`). Give anything that must keep
 * its own look the `not-prose` class. A host that only takes a class string (a ProseMirror root) uses `proseVariants`.
 */
declare function Prose({ className, size, render, ...props }: ProseProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
//#endregion
export { Prose, type ProseProps, proseVariants };