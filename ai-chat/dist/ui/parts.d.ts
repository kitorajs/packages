import { Artifact, Attachment, JsonValue, ReasoningPart, Source, ToolCallPart } from "../core/types.js";
import { DisclosureOptions } from "../react/use-disclosure.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/parts.d.ts
export interface ReasoningViewProps extends DisclosureOptions {
  /** The reasoning part to show. */
  readonly part: ReasoningPart;
  /** Classes for the fold's root element. */
  readonly className?: string;
}
/**
 * The model's thinking: live text while it streams, "Thought for 4.2s" folded once done. One `TraceStep` drawn on its own,
 * so it looks as it always did and reads the same inside a `Trace` (`Message.Parts groupSteps`).
 */
export declare function ReasoningView({ part, className, ...disclosure }: ReasoningViewProps): import("react/jsx-runtime").JSX.Element;
/** One-line argument summary for the card header: `query: "rust async", limit: 5`. */
export declare function summarizeArgs(args: JsonValue): string;
export interface ToolCallCardProps {
  /** The tool call to show. */
  readonly part: ToolCallPart;
  /** A friendlier title per tool name ("Searched the web"); default the raw name. */
  readonly title?: string;
  /** Custom body for the result (a weather card, a chart); default the JSON. */
  readonly renderResult?: (result: JsonValue) => ReactNode;
  /** Shown on `pending` calls: approve / deny buttons for human-in-the-loop tools. */
  readonly onApprove?: (id: string) => void;
  /** Called when Deny is pressed on a `pending` call, with its id. */
  readonly onDeny?: (id: string) => void;
  /** The details (input and result) fold; controlled or not, closed by default. */
  readonly open?: boolean;
  /** Whether the details start open when uncontrolled. */
  readonly defaultOpen?: boolean;
  /** Called when the details open or close, with whether they are open. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Classes for the card's root element. */
  readonly className?: string;
  /** Classes for the card's header, approval row, error and body. */
  readonly classNames?: {
    readonly header?: string;
    readonly approval?: string;
    readonly error?: string;
    readonly body?: string;
  };
}
/** A tool call as a card: name, argument summary, status and time, approve / deny for pending calls, and folded input and result. */
export declare function ToolCallCard({ part, title, renderResult, onApprove, onDeny, className, classNames, ...disclosure }: ToolCallCardProps): import("react/jsx-runtime").JSX.Element;
export interface ToolCallStepProps extends Omit<ToolCallCardProps, "classNames" | "open" | "defaultOpen" | "onOpenChange"> {
  /** Whether the input and result are open (controlled, with `onOpenChange`); open while running and closed once done when omitted, until the reader toggles it. */
  readonly open?: boolean;
  /** Called when the step opens or closes, with whether it is open. */
  readonly onOpenChange?: (open: boolean) => void;
}
/**
 * A tool call as one `TraceStep` (for a `Trace`, as `Message.Parts groupSteps` draws them): its title, the argument summary
 * as the description, the shared status word and icon, the duration, Allow / Deny on a pending call and the error, with
 * the input and result folded under it.
 */
export declare function ToolCallStep({ part, title, renderResult, onApprove, onDeny, open, onOpenChange, className }: ToolCallStepProps): import("react/jsx-runtime").JSX.Element;
/** One source as a compact card: favicon-like initial, site, title, snippet. */
export declare function SourceCard({ source, index, className }: {
  /** The cited document. */
  readonly source: Source;
  /** Its 1-based number, the one the text cites as `[n]`. */
  readonly index: number;
  /** Classes for the card's link element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface SourceListProps extends DisclosureOptions {
  /** The cited documents, in citation order; nothing renders when empty. */
  readonly sources: readonly Source[];
  /** Draws one source; default `SourceCard`. */
  readonly renderSource?: (source: Source, index: number) => ReactNode;
  /** Classes for the fold's root element. */
  readonly className?: string;
}
/** The sources a message cites, open by default; `renderSource` swaps the card. */
export declare function SourceList({ sources, renderSource, className, defaultOpen, ...disclosure }: SourceListProps): import("react/jsx-runtime").JSX.Element | null;
/** A file chip: icon or thumbnail, name, size, and an optional remove button (composer). */
export declare function AttachmentChip({ attachment, onRemove, className }: {
  /** The file shown. */
  readonly attachment: Attachment;
  /** Called when the remove button is pressed; the button shows only when set. */
  readonly onRemove?: () => void;
  /** Classes for the chip. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The card a message shows for an artifact; clicking opens it in the side panel. */
export declare function ArtifactCard({ artifact, active, onOpen, className }: {
  /** The artifact the card stands for. */
  readonly artifact: Artifact;
  /** Whether the artifact is the one open in the side panel. */
  readonly active?: boolean;
  /** Called when the card is clicked, with its artifact. */
  readonly onOpen?: (artifact: Artifact) => void;
  /** Classes for the card's button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion