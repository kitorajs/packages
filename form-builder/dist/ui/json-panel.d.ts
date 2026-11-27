import { BuilderCodec } from "../core/adapters.js";
import "../core/index.js";
//#region src/ui/json-panel.d.ts
/** Class names for the JSON panel's parts. */
export interface JsonPanelClassNames {
  readonly root?: string;
  readonly tabs?: string;
  readonly code?: string;
  readonly textarea?: string;
  readonly button?: string;
  readonly error?: string;
}
export interface BuilderJsonPanelProps {
  /** Extra classes on the root element. */
  readonly className?: string;
  /** Classes for each part of the panel. */
  readonly classNames?: JsonPanelClassNames;
  /** Called after an import replaced the form. */
  readonly onImported?: () => void;
  /**
   * Copy the exported text (to the clipboard when omitted). Resolve false when it failed.
   * @default `copyText`
   */
  readonly onCopy?: (text: string) => Promise<boolean>;
  /**
   * Save the exported text (a file download named by the codec when omitted).
   * @default `download`
   */
  readonly onDownload?: (text: string, codec: BuilderCodec) => void;
}
/** The export / import body; put it in a dialog (`BuilderJsonDialog`) or anywhere else. */
export declare function BuilderJsonPanel({ onImported, className, classNames, onCopy, onDownload }: BuilderJsonPanelProps): import("react/jsx-runtime").JSX.Element;
/** The panel in a dialog. Inside `FormBuilder.Root` it follows the root's JSON button when `open` is omitted. */
export declare function BuilderJsonDialog({ open, onOpenChange, ...panel }: {
  /** Whether the dialog is open, controlled; omitted inside `FormBuilder.Root`, it follows the root's JSON button. */
  readonly open?: boolean;
  /** Called when the dialog opens or closes, with the new open state. */
  readonly onOpenChange?: (open: boolean) => void;
} & Omit<BuilderJsonPanelProps, "onImported">): import("react/jsx-runtime").JSX.Element;
//#endregion