import { Attachment, ChatUser } from "../core/model.js";
//#region src/ui/composer.d.ts
/** Composer grows to at most this many pixels before it scrolls. */
export declare const COMPOSER_MAX_HEIGHT_PX = 160;
export interface ComposerProps {
  /** Called when the message is sent (Enter or the send button), with its text and attachments. */
  readonly onSend: (text: string, attachments: readonly Attachment[]) => void;
  /** People offered by `@` autocomplete. @default [] */
  readonly users?: readonly ChatUser[];
  /** Shown in the empty text box. @default "Message" */
  readonly placeholder?: string;
  /** Initial text (uncontrolled); changing it does not reset the composer (use `key` for that). @default "" */
  readonly initialText?: string;
  /** The text, when the host controls it (a saved draft, a template); pair with `onValueChange`. */
  readonly value?: string;
  /** Every text change, controlled or not (sending clears it to ""). */
  readonly onValueChange?: (text: string) => void;
  /** Fires on every edit with whether text is non-empty: hosts drive typing signals from it. */
  readonly onTypingChange?: (typing: boolean) => void;
  /** Up arrow in an empty composer: hosts open "edit my last message". */
  readonly onEditLast?: () => void;
  /** Called when Escape or the cancel button is pressed; the cancel button shows only when set (inline edit). */
  readonly onCancel?: () => void;
  /** Whether files can be attached by the attach button, drop or paste. @default true */
  readonly allowAttachments?: boolean;
  /** Whether the formatting toolbar shows. @default true */
  readonly showToolbar?: boolean;
  /** Label of the send button ("Send", "Save", "Comment"). @default "Send" */
  readonly submitLabel?: string;
  /** Whether the text box takes focus on mount, with the caret at the end. */
  readonly autoFocus?: boolean;
  /** Classes for the composer's root element. */
  readonly className?: string;
  /** Per-part classes, merged after ours. */
  readonly classNames?: ComposerClassNames;
  /** Whether to use the tighter padding, for inline edits and replies. */
  readonly compact?: boolean;
}
/** The composer's styled parts, each taking extra classes through `classNames`. */
export interface ComposerClassNames {
  readonly root?: string;
  readonly textarea?: string;
  readonly toolbar?: string;
  readonly send?: string;
  readonly mentions?: string;
}
/** The message composer: auto-growing text box with `@` mentions, formatting marks, attachments, and Enter to send. */
export declare function Composer({ onSend, users, placeholder, initialText, value, onValueChange, onTypingChange, onEditLast, onCancel, allowAttachments, showToolbar, submitLabel, autoFocus, className, classNames, compact }: ComposerProps): import("react/jsx-runtime").JSX.Element;
//#endregion