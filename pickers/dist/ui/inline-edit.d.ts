import { InlineEditApi, InlineEditBehaviourOptions, InlineEditOptions } from "../react/use-inline-edit.js";
import "../react/index.js";
import { FocusEvent, KeyboardEvent, ReactNode, RefObject } from "react";
//#region src/ui/inline-edit.d.ts
/** Turns a value into the default input's text and back. */
export interface InlineEditCodec<T> {
  readonly format: (value: T) => string;
  readonly parse: (text: string) => T;
}
/** The identity codec for string values. */
export declare const TEXT_CODEC: InlineEditCodec<string>;
/** Every styled part, for `classNames`. */
export type InlineEditPart = "root" | "preview" | "input" | "error" | "controls" | "submit" | "cancel";
/** One extra class per part, merged after the part's own classes. */
export type InlineEditClassNames = Partial<Readonly<Record<InlineEditPart, string>>>;
/** What `InlineEdit.Input`'s `render` slot receives: the draft, a setter, and the props an editor element needs. */
export interface InlineEditInputField<T> {
  readonly value: T;
  readonly setValue: (value: T) => void;
  readonly pending: boolean;
  readonly error: string | null;
  readonly submit: () => void;
  readonly cancel: () => void;
  /** Spread on the editing element: id, autofocus, the Enter/Escape keys, blur-to-submit, aria-invalid/-describedby/-label, read-only while pending. */
  readonly inputProps: {
    readonly id: string;
    readonly autoFocus: true;
    readonly readOnly: boolean;
    readonly "aria-label"?: string;
    readonly "aria-invalid"?: true;
    readonly "aria-describedby"?: string;
    readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
    readonly onBlur: (event: FocusEvent<HTMLElement>) => void;
  };
}
/** What a set's `useContext` returns inside its Root: the edit state plus what the parts share. */
export interface InlineEditContextValue<T> {
  /** The headless edit state and actions (see `useInlineEdit`). */
  readonly edit: InlineEditApi<T>;
  /** The Root's per-part classes. */
  readonly classNames: InlineEditClassNames;
  /** The editor's id. */
  readonly inputId: string;
  /** The error message's id, which the editor's `aria-describedby` points at while there is an error. */
  readonly errorId: string;
  /** The Root's `aria-label`, spoken on the preview and the editor. */
  readonly label: string | undefined;
  /** The Root's placeholder for an empty value. */
  readonly placeholder: string | undefined;
  /** The text codec in effect (the Root's, else the set's). */
  readonly codec: InlineEditCodec<T> | undefined;
  /** The preview button, where focus returns after a submit or cancel. */
  readonly previewRef: RefObject<HTMLButtonElement | null>;
  /** Submit, then return focus to the preview if the editor closed. */
  readonly submitAndReturn: () => void;
  /** Cancel and return focus to the preview. */
  readonly cancelAndReturn: () => void;
  /** The editor's key and blur handlers (shared by the default input and the render slot). */
  readonly fieldFor: (multiline: boolean) => InlineEditInputField<T>;
}
/** Root's own props, beside the value and behaviour options of `useInlineEdit`. */
export interface InlineEditRootOwnProps<T> {
  /**
   * Whether blur submits; `false` makes blur cancel instead.
   * @default true
   */
  readonly submitOnBlur?: boolean;
  /** Text codec for the default input; overrides the one given to `createInlineEdit`. */
  readonly codec?: InlineEditCodec<T>;
  /** The field's name, announced on the preview and the editor ("Title"). */
  readonly "aria-label"?: string;
  /** Shown in the preview when the value formats to empty. Default "Empty". */
  readonly placeholder?: string;
  /** Extra classes for the root element. */
  readonly className?: string;
  /** One class per part (merged after the part's own classes). */
  readonly classNames?: InlineEditClassNames;
  /** Parts, or a function of the edit state for typed editors and custom previews. */
  readonly children: ReactNode | ((edit: InlineEditApi<T>) => ReactNode);
}
export type InlineEditRootProps<T> = InlineEditOptions<T> & InlineEditRootOwnProps<T>;
export interface InlineEditPreviewProps<T> {
  /** Extra classes for the preview button. */
  readonly className?: string;
  /** Id of the preview button, e.g. so an outside `<label htmlFor>` names it (the form field's label does). */
  readonly id?: string;
  /** Names the preview from outside (an external label); the Root's `aria-label` is spoken otherwise. */
  readonly "aria-labelledby"?: string;
  /** Help or error text read with the preview. */
  readonly "aria-describedby"?: string;
  /** The shown value; default the codec's text (else `String(value)`), or the placeholder when empty. */
  readonly children?: ReactNode | ((value: T) => ReactNode);
  /**
   * Whether to show a pencil on hover.
   * @default true
   */
  readonly icon?: boolean;
}
export interface InlineEditInputProps<T> {
  /** Extra classes for the default input or Textarea. */
  readonly className?: string;
  /** Placeholder for the default input while its text is empty. */
  readonly placeholder?: string;
  /**
   * Whether to edit in a Textarea: Enter makes a new line, Ctrl/⌘+Enter submits.
   * @default false
   */
  readonly multiline?: boolean;
  /** Draw any editor (a NumberInput, a select…) from the draft and the editor props. */
  readonly render?: (field: InlineEditInputField<T>) => ReactNode;
}
interface ButtonPartProps {
  readonly className?: string;
  readonly children?: ReactNode;
  readonly "aria-label"?: string;
}
/**
 * A typed set of InlineEdit parts for values of type `T`, with their own
 * context. Pass a `codec` to let the default `Input` edit `T` as text;
 * without one, give `Input` a `render` slot.
 */
export declare function createInlineEdit<T>({ codec: defaultCodec }?: {
  readonly codec?: InlineEditCodec<T>;
}): {
  Root: ({ submitOnBlur, codec, "aria-label": label, placeholder, className, classNames, children, ...options }: InlineEditRootProps<T>) => import("react/jsx-runtime").JSX.Element;
  Preview: ({ className, children, icon, id, "aria-labelledby": labelledBy, "aria-describedby": describedBy }: InlineEditPreviewProps<T>) => import("react/jsx-runtime").JSX.Element | null;
  Input: ({ className, placeholder, multiline, render }: InlineEditInputProps<T>) => import("react/jsx-runtime").JSX.Element | null;
  Error: ({ className }: {
    readonly className?: string;
  }) => import("react/jsx-runtime").JSX.Element | null;
  Controls: ({ className, children }: {
    readonly className?: string;
    readonly children?: ReactNode;
  }) => import("react/jsx-runtime").JSX.Element | null;
  Submit: ({ className, children, "aria-label": ariaLabelProp }: ButtonPartProps) => import("react/jsx-runtime").JSX.Element;
  Cancel: ({ className, children, "aria-label": ariaLabelProp }: ButtonPartProps) => import("react/jsx-runtime").JSX.Element;
  useContext: () => InlineEditContextValue<T>;
};
export interface InlineEditProps extends InlineEditBehaviourOptions<string>, Omit<InlineEditRootOwnProps<string>, "children"> {
  /** The controlled text. */
  readonly value?: string;
  /**
   * Initial text when uncontrolled.
   * @default ""
   */
  readonly defaultValue?: string;
  /**
   * Whether to edit in a Textarea (Ctrl/⌘+Enter submits).
   * @default false
   */
  readonly multiline?: boolean;
  /**
   * Whether to show Save / Cancel buttons while editing.
   * @default false
   */
  readonly controls?: boolean;
}
/** The ready-made text inline edit, composed only from the public parts: preview, input, controls, error. */
declare function InlineEditPreset({ value, defaultValue, multiline, controls, placeholder, ...root }: InlineEditProps): import("react/jsx-runtime").JSX.Element;
/** The text inline edit (see file header), plus its parts. For other value types use {@link createInlineEdit}. */
export declare const InlineEdit: typeof InlineEditPreset & {
  Root: ({ submitOnBlur, codec, "aria-label": label, placeholder, className, classNames, children, ...options }: InlineEditRootProps<string>) => import("react/jsx-runtime").JSX.Element;
  Preview: ({ className, children, icon, id, "aria-labelledby": labelledBy, "aria-describedby": describedBy }: InlineEditPreviewProps<string>) => import("react/jsx-runtime").JSX.Element | null;
  Input: ({ className, placeholder, multiline, render }: InlineEditInputProps<string>) => import("react/jsx-runtime").JSX.Element | null;
  Error: ({ className }: {
    readonly className?: string;
  }) => import("react/jsx-runtime").JSX.Element | null;
  Controls: ({ className, children }: {
    readonly className?: string;
    readonly children?: ReactNode;
  }) => import("react/jsx-runtime").JSX.Element | null;
  Submit: ({ className, children, "aria-label": ariaLabelProp }: ButtonPartProps) => import("react/jsx-runtime").JSX.Element;
  Cancel: ({ className, children, "aria-label": ariaLabelProp }: ButtonPartProps) => import("react/jsx-runtime").JSX.Element;
  useContext: () => InlineEditContextValue<string>;
};
//#endregion
export {};