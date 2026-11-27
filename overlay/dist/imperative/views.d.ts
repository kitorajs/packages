import { GuardConfirmViewProps } from "../react/confirm-view.js";
import "../react/index.js";
import { ComponentType, ReactNode } from "react";
//#region src/imperative/views.d.ts
/** `confirm()`'s view: the guard confirm's props, so one preset serves both. An empty `description` means none. */
export type ConfirmViewProps = GuardConfirmViewProps;
export interface AlertViewProps {
  /** Heading of the alert. */
  readonly title: string;
  /** Empty means none. */
  readonly description: string;
  /** Text of the single acknowledge button. */
  readonly okLabel: string;
  /** Called when the user acknowledges the alert. */
  readonly onOk: () => void;
}
export interface PromptViewProps {
  /** Heading of the prompt. */
  readonly title: string;
  /** Empty means none. */
  readonly description: string;
  /** Accessible label of the input; defaults to the title. */
  readonly label: string;
  /** Value the input starts with. */
  readonly defaultValue: string;
  /** Placeholder shown in the empty input. */
  readonly placeholder: string;
  /** Text of the submit button. */
  readonly submitLabel: string;
  /** Text of the cancel button. */
  readonly cancelLabel: string;
  /** A message when `value` is not acceptable, else null. The view shows it and does not submit. */
  readonly validate: (value: string) => string | null;
  /** Called when the user submits a value that passes `validate`, with that value. */
  readonly onSubmit: (value: string) => void;
  /** Called when the user cancels the prompt. */
  readonly onCancel: () => void;
}
/** One answer of `choose()`. */
export interface ChoiceOption<K extends string> {
  readonly key: K;
  readonly label: string;
  readonly destructive?: boolean;
}
/** `choose()`'s view. Keys are plain strings here so ONE registered view serves every `choose<K>`; the sugar maps the key back to `K`. */
export interface ChooseViewProps {
  /** Heading of the choice. */
  readonly title: string;
  /** Empty means none. */
  readonly description: string;
  /** The answers offered, one button each. */
  readonly options: readonly ChoiceOption<string>[];
  /** Text of the cancel button. */
  readonly cancelLabel: string;
  /** Called when the user picks an answer, with its key. */
  readonly onChoose: (key: string) => void;
  /** Called when the user cancels without picking. */
  readonly onCancel: () => void;
}
/** What a host registers. Every slot optional: a missing one uses the fallback described above. */
export interface OverlayViews {
  readonly confirm?: ComponentType<ConfirmViewProps>;
  readonly alert?: ComponentType<AlertViewProps>;
  readonly prompt?: ComponentType<PromptViewProps>;
  readonly choose?: ComponentType<ChooseViewProps>;
}
/**
 * Registers sugar views for every overlay rendered below it. Overlays
 * opened through the module-level `overlays` render in the provider's ROOT host,
 * so for those this must sit ABOVE `OverlayProvider`; scoped overlays read it
 * from anywhere above their `OverlayScope`.
 */
export declare function OverlayViewsProvider({ views, children }: {
  /** The views to use; a missing slot falls back to the guard confirm view or the unstyled default. */
  views: OverlayViews;
  /** The tree whose overlays render with these views. */
  children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Unstyled default view of `alert()`: a heading, an optional description and one OK button. */
export declare function DefaultAlertView({ title, description, okLabel, onOk }: AlertViewProps): import("react/jsx-runtime").JSX.Element;
/** Unstyled default view of `prompt()`: a form with a labelled input, an inline validation error, and cancel and submit buttons. */
export declare function DefaultPromptView({ title, description, label, defaultValue, placeholder, submitLabel, cancelLabel, validate, onSubmit, onCancel }: PromptViewProps): import("react/jsx-runtime").JSX.Element;
/** Unstyled default view of `choose()`: a heading, an optional description, a cancel button and one button per option. */
export declare function DefaultChooseView({ title, description, options, cancelLabel, onChoose, onCancel }: ChooseViewProps): import("react/jsx-runtime").JSX.Element;
//#endregion