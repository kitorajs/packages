import { Artifact } from "../core/types.js";
import { MarkdownRenderers } from "./markdown.js";
import { ReactNode } from "react";
//#region src/ui/artifact-panel.d.ts
/** Which tab of the artifact panel shows: the rendered `preview` or the `code` (source). */
export type ArtifactView = "code" | "preview";
/** The file name Download saves an artifact as: its slugged title with an extension for its kind or language. */
export declare function artifactFileName(artifact: Artifact): string;
/** The default code view: numbered lines, monospace, no highlighting. */
export declare function CodeLines({ text }: {
  /** The code to show, split into numbered lines. */
  readonly text: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ArtifactPanelProps {
  /** The artifact shown. */
  readonly artifact: Artifact;
  /** Called when the close button is pressed; the button shows only when set. */
  readonly onClose?: () => void;
  /** Controlled tab. */
  readonly view?: ArtifactView;
  /** Starting tab; default Preview for pages and documents, Code for code. */
  readonly defaultView?: ArtifactView;
  /** Called when the tab changes, with the new view. */
  readonly onViewChange?: (view: ArtifactView) => void;
  /** Draws the code view (e.g. with highlighting); default numbered plain lines. */
  readonly renderCode?: (artifact: Artifact) => ReactNode;
  /** Draws an `html` artifact's preview; default a sandboxed iframe (scripts, no same-origin). */
  readonly renderPreview?: (artifact: Artifact) => ReactNode;
  /** Pieces of the markdown a `document` artifact renders with. */
  readonly markdown?: MarkdownRenderers;
  /** Classes for the panel's root element. */
  readonly className?: string;
  /** Classes for the panel's header and body. */
  readonly classNames?: {
    readonly header?: string;
    readonly body?: string;
  };
}
/** The side panel for an artifact: title, Preview / Code tabs, copy, download and close, with a sandboxed preview for pages. */
export declare function ArtifactPanel({ artifact, onClose, view: viewProp, defaultView, onViewChange, renderCode, renderPreview, markdown, className, classNames }: ArtifactPanelProps): import("react/jsx-runtime").JSX.Element;
//#endregion