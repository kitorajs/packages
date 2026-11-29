import { FormDef, TranslateText, Translator } from "@kitora/form/core";
import { ReactNode } from "react";
import { WidgetRegistry } from "@kitora/form/auto";
//#region src/ui/preview.d.ts
/** Class names for the preview's parts. */
export interface PreviewClassNames {
  readonly root?: string;
  readonly form?: string;
  readonly payload?: string;
  readonly empty?: string;
}
export interface FormPreviewProps {
  /** The engine definition to render. */
  readonly def: FormDef;
  /** The widgets to render it with (AutoForm's own when omitted). */
  readonly widgets?: WidgetRegistry;
  /** Extra classes on the root element. */
  readonly className?: string;
  /** Classes for each part of the preview. */
  readonly classNames?: PreviewClassNames;
  /** The submit button's text; default the form catalog's `form.submit` in the preview's language ("Submit" in English). */
  readonly submitLabel?: string;
  /** Called with each submitted payload (the payload panel shows it too). */
  readonly onSubmit?: (payload: Record<string, unknown>) => void;
  /** Replaces the payload panel; return null to hide it. */
  readonly renderPayload?: (payload: Record<string, unknown> | undefined) => ReactNode;
  /** The built-in words and locale to render in (English when omitted); a change switches the live preview, values kept. */
  readonly messages?: Translator;
  /** The app's lookup for `{ t, default }` texts, called in `messages`' locale (each text's default when omitted). */
  readonly translate?: TranslateText;
}
/** A definition, rendered with AutoForm, plus the submitted payload. Usable without a builder. */
export declare function FormPreview({ def, widgets, className, classNames, submitLabel, onSubmit, renderPayload, messages, translate }: FormPreviewProps): import("react/jsx-runtime").JSX.Element;
/** The builder's preview pane. */
export declare function BuilderPreview({ className, classNames }: {
  /** Extra classes on the pane. */
  readonly className?: string;
  /** Classes for each part of the preview. */
  readonly classNames?: PreviewClassNames;
}): import("react/jsx-runtime").JSX.Element;
//#endregion