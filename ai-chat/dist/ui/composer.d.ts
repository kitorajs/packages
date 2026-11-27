import { Attachment } from "../core/types.js";
import { SlashCommand } from "../core/composer.js";
import { ComposerController, UseComposerOptions } from "../react/use-composer.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/composer.d.ts
/** The nearest Composer.Root's controller; throws outside one. */
export declare function useComposerContext(): ComposerController;
export interface ComposerRootProps extends UseComposerOptions {
  /** The composer's parts (`Composer.Box`, `Composer.Input`, `Composer.Submit`…) in your order. */
  readonly children: ReactNode;
  /** Classes for the root element. */
  readonly className?: string;
}
/** Owns the composer state; every other part reads it. Carries `data-streaming` and `data-menu-open`; the box gets `data-dnd-native="accept"` while files hover it. */
declare function ComposerRoot({ children, className, ...options }: ComposerRootProps): import("react/jsx-runtime").JSX.Element;
/** The bordered frame; files dropped on it from the desktop attach (through the dnd kit). */
declare function ComposerBox({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The attached files as removable chips; renders nothing while there are none. */
declare function ComposerAttachments({ className, renderAttachment }: {
  readonly className?: string;
  readonly renderAttachment?: (attachment: Attachment, remove: () => void) => ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
export interface ComposerInputProps {
  /** Shown in the empty text box. @default "Message…" */
  readonly placeholder?: string;
  /** Whether the text box takes focus on mount. */
  readonly autoFocus?: boolean;
  /** Classes for the text box. */
  readonly className?: string;
  /** Accessible name; default "Message". */
  readonly label?: string;
}
declare function ComposerInput({ placeholder, autoFocus, className, label }: ComposerInputProps): import("react/jsx-runtime").JSX.Element;
/** The slash-command listbox, above the box; renders nothing while closed. `renderCommand` draws one option's content. */
declare function ComposerCommandMenu(props: {
  readonly className?: string;
  readonly renderCommand?: (command: SlashCommand, active: boolean) => ReactNode;
  readonly hints?: boolean;
}): import("react/jsx-runtime").JSX.Element | null;
/** The row under the textarea: attach button, host controls, the submit button pushed right. */
declare function ComposerToolbar({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Opens the file picker; renders nothing when files are off. */
declare function ComposerAttachButton({ className, label, children }: {
  readonly className?: string;
  readonly label?: string;
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Send while idle, Stop while a reply streams (Esc in the input also stops). */
declare function ComposerSubmit({ className, sendLabel, stopLabel }: {
  readonly className?: string;
  readonly sendLabel?: string;
  readonly stopLabel?: string;
}): import("react/jsx-runtime").JSX.Element;
declare function ComposerFootnote({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Per-part classes for the preset. */
export interface ComposerClassNames {
  readonly box?: string;
  readonly attachments?: string;
  readonly input?: string;
  readonly menu?: string;
  readonly toolbar?: string;
  readonly attach?: string;
  readonly submit?: string;
  readonly footnote?: string;
}
export interface ComposerProps extends Omit<UseComposerOptions, "allowFiles"> {
  /** Shown in the empty text box; defaults to "Message…". */
  readonly placeholder?: string;
  /** Turns attachments off when false; default true. */
  readonly attachments?: boolean;
  /** Left side of the toolbar, e.g. a model picker or tool toggles. */
  readonly toolbar?: ReactNode;
  /** Small print under the box ("Answers can be wrong."). */
  readonly footnote?: ReactNode;
  /** Whether the text box takes focus on mount. */
  readonly autoFocus?: boolean;
  /** Classes for the composer's root element. */
  readonly className?: string;
  /** Classes for each part of the preset: box, attachments, input, menu, toolbar, attach, submit and footnote. */
  readonly classNames?: ComposerClassNames;
}
/** The preset: every part in the usual order. Rebuild it from `Composer.*` to reorder or replace any piece. */
declare function ComposerPreset({ placeholder, attachments, toolbar, footnote, autoFocus, className, classNames, ...options }: ComposerProps): import("react/jsx-runtime").JSX.Element;
/** The composer preset, with its parts as `Composer.Root`, `Composer.Input`, … for building your own. */
export declare const Composer: typeof ComposerPreset & {
  Root: typeof ComposerRoot;
  Box: typeof ComposerBox;
  Attachments: typeof ComposerAttachments;
  Input: typeof ComposerInput;
  CommandMenu: typeof ComposerCommandMenu;
  Toolbar: typeof ComposerToolbar;
  AttachButton: typeof ComposerAttachButton;
  Submit: typeof ComposerSubmit;
  Footnote: typeof ComposerFootnote;
  /** The nearest Composer.Root's controller, for parts of your own. */
  useContext: typeof useComposerContext;
};
//#endregion
export {};