import { ReactNode } from "react";
//#region src/ui/model-selector.d.ts
/** Above this many models the selector is searchable unless `searchable` says otherwise. */
export declare const MODEL_SELECTOR_SEARCH_AFTER = 8;
/** One model the selector offers. */
export interface ModelOption {
  /** The value the selector reports and a form posts. */
  readonly id: string;
  /** The model's name, shown in the trigger and the list (and matched by typeahead and search). */
  readonly label: string;
  /** Who serves it; models are grouped under this heading. */
  readonly provider: string;
  /** A small logo or icon before the name (decorative: give an `svg` or `img` with an empty alt). */
  readonly icon?: ReactNode;
  /** One line under the name in the list. */
  readonly description?: string;
  /** The context window in tokens, shown as a badge ("200K context"). */
  readonly contextWindow?: number;
  /** Short capability tags shown as badges ("reasoning", "vision"). */
  readonly tags?: readonly string[];
  /** Listed but not choosable. */
  readonly disabled?: boolean;
}
/** Every word ModelSelector shows or reads; pass `labels` to translate any of them. */
export interface ModelSelectorLabels {
  /** The trigger's accessible name ("Model"); a `Field` label names it instead when there is one. */
  readonly trigger: string;
  /** What the trigger shows while no model is chosen. */
  readonly placeholder: string;
  /** The search box's placeholder. */
  readonly searchPlaceholder: string;
  /** The search box's accessible name. */
  readonly search: string;
  /** What the list shows when no model matches the query. */
  readonly empty: string;
  /** The context-window badge, given the compact count ("200K"). */
  readonly contextWindow: (tokens: string) => string;
}
/** The English labels. */
export declare const DEFAULT_MODEL_SELECTOR_LABELS: ModelSelectorLabels;
/** A class per part, merged after the part's own classes. */
export interface ModelSelectorClassNames {
  /** The trigger button. */
  readonly trigger?: string;
  /** The popup panel. */
  readonly content?: string;
  /** Each item. */
  readonly item?: string;
}
export interface ModelSelectorProps {
  /** The models to offer, grouped by `provider` in the order the providers first appear. */
  readonly models: readonly ModelOption[];
  /** The chosen model's id (controlled); `null` for none. */
  readonly value?: string | null;
  /**
   * The model chosen at first (uncontrolled).
   * @default null
   */
  readonly defaultValue?: string | null;
  /** Called with the chosen id and its model. */
  readonly onValueChange?: (id: string | null, model: ModelOption | null) => void;
  /** The field name a form posts the chosen id under. */
  readonly name?: string;
  /** The id of a `<form>` elsewhere in the document to post with. */
  readonly form?: string;
  /**
   * A form refuses to submit while no model is chosen.
   * @default false
   */
  readonly required?: boolean;
  /**
   * Not interactive.
   * @default false
   */
  readonly disabled?: boolean;
  /**
   * Shows the choice but cannot change it.
   * @default false
   */
  readonly readOnly?: boolean;
  /**
   * A search box at the top of the list that matches names, providers and tags.
   * @default true above 8 models (`MODEL_SELECTOR_SEARCH_AFTER`)
   */
  readonly searchable?: boolean;
  /**
   * `compact` is a small borderless trigger for `Composer.Toolbar`; `default` is a form control.
   * @default "default"
   */
  readonly size?: "compact" | "default";
  /**
   * Draw the list as a bottom sheet below this width: `"mobile"` (640px) or a width in px; `false` never. A searchable list stays anchored.
   * @default "mobile"
   */
  readonly sheet?: "mobile" | number | false;
  /**
   * Which side of the trigger the list opens on (it flips when there is no room).
   * @default "bottom"
   */
  readonly side?: "top" | "bottom";
  /** The locale the context window is formatted in; the runtime's default when unset. */
  readonly locale?: Intl.LocalesArgument;
  /**
   * Words to replace (merged over {@link DEFAULT_MODEL_SELECTOR_LABELS}).
   * @default {}
   */
  readonly labels?: Partial<ModelSelectorLabels>;
  /** Classes for the trigger (merged after `classNames.trigger`). */
  readonly className?: string;
  /**
   * A class per part.
   * @default {}
   */
  readonly classNames?: ModelSelectorClassNames;
}
/**
 * A model picker on ui's `Select`: models grouped by provider, each with its icon, description and tags, a search box above 8
 * models, a bottom sheet on a phone, and a `name` that posts the chosen id with a form.
 */
export declare function ModelSelector({ models, value, defaultValue, onValueChange, name, form, required, disabled, readOnly, searchable, size, sheet, side, locale, labels: labelsProp, className, classNames }: ModelSelectorProps): import("react/jsx-runtime").JSX.Element;
//#endregion