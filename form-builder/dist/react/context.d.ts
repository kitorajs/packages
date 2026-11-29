import { BuilderDoc, BuilderItem, IdFactory } from "../core/types.js";
import { PaletteEntry } from "../core/catalog.js";
import { ImportOptions } from "../core/convert.js";
import { Problem } from "../core/problems.js";
import { BuilderAction, BuilderMode, BuilderState } from "../core/state.js";
import { BuilderCodec } from "../core/adapters.js";
import "../core/index.js";
import { FormDef, ModelRegistry, TranslateText, Translator } from "@kitora/form/core";
import { ReactNode } from "react";
import { WidgetRegistry } from "@kitora/form/auto";
//#region src/react/context.d.ts
/** One language the builder's preview can render in. */
export interface BuilderLocale {
  /** The locale tag passed to `translate` (`"de"`, `"pt-BR"`). */
  readonly locale: string;
  /** Its name in the picker ("Deutsch"). */
  readonly label: string;
  /** The form's built-in words in it; default the shipped bundle for `locale` (`en`, `de`), else English. */
  readonly messages?: Translator;
}
/**
 * For an app that ships translated forms: the languages and the app's own `translate` function (the one its forms use).
 * The preview renders through the language picked in the toolbar, and each text in the inspector shows its key and
 * whether that language has an entry, with the key editable beside the default words.
 */
export interface BuilderTranslations {
  /** The languages to preview in; the first is the default. */
  readonly locales: readonly BuilderLocale[];
  /** The app's lookup for `{ t, default }` texts: `(key, defaultText, locale) => string | undefined`. */
  readonly translate: TranslateText;
}
/** Options for `useFormBuilder` (and props of `FormBuilderProvider` / `FormBuilder.Root`): the document, selection and mode, each controlled or uncontrolled, plus the palette, widgets, registry and codec. */
export interface FormBuilderOptions {
  /** The document, controlled. Pair with `onChange`. */
  readonly doc?: BuilderDoc;
  /** The starting document (uncontrolled). */
  readonly defaultDoc?: BuilderDoc;
  /** Or start from an engine definition; wins over `defaultDoc`. */
  readonly defaultDef?: FormDef;
  /** Called with the document after every change (and on undo / redo). */
  readonly onChange?: (doc: BuilderDoc) => void;
  /** The selected item id, controlled (null for none). */
  readonly selectedId?: string | null;
  /** The starting selection (uncontrolled); null for none. */
  readonly defaultSelectedId?: string | null;
  /** Called when the selection changes, with the new item id (null for none). */
  readonly onSelectedIdChange?: (id: string | null) => void;
  /** Edit or preview, controlled. */
  readonly mode?: BuilderMode;
  /** The starting mode (uncontrolled). */
  readonly defaultMode?: BuilderMode;
  /** Called when the mode changes, with the new mode. */
  readonly onModeChange?: (mode: BuilderMode) => void;
  /**
   * What the palette offers.
   * @default `DEFAULT_PALETTE`
   */
  readonly palette?: readonly PaletteEntry[];
  /**
   * Widgets the canvas and preview render with (the engine's `defaultWidgets` when omitted).
   * @default `defaultWidgets`
   */
  readonly widgets?: WidgetRegistry;
  /**
   * The registry an import is checked against (the engine's catalog registry when omitted).
   * @default `catalogRegistry()`
   */
  readonly registry?: ModelRegistry;
  /**
   * How the document becomes text and back (JSON panel, storage).
   * @default `JSON_CODEC`
   */
  readonly codec?: BuilderCodec;
  /**
   * Builder id factory (tests pass a counter).
   * @default `randomId`
   */
  readonly newId?: IdFactory;
  /** Languages and the app's `translate`: a preview language picker, and keys with their entries in the inspector. */
  readonly translations?: BuilderTranslations;
  /** The preview's language, controlled (a `locale` of `translations.locales`). Pair with `onPreviewLocaleChange`. */
  readonly previewLocale?: string;
  /** The starting preview language (uncontrolled); default the first of `translations.locales`. */
  readonly defaultPreviewLocale?: string;
  /** Called when the preview language changes. */
  readonly onPreviewLocaleChange?: (locale: string) => void;
}
/** A running builder, from `useFormBuilder` or `useBuilder`: the state, `dispatch`, and everything derived from the current document. */
export interface FormBuilderApi {
  /** The effective state (controlled values already applied). */
  readonly state: BuilderState;
  /** Applies a `BuilderAction`; every document change is one undo step. */
  readonly dispatch: (action: BuilderAction) => void;
  /** The current document. */
  readonly doc: BuilderDoc;
  /** The engine definition of `doc` (memoised per doc). */
  readonly def: FormDef;
  /** The selected item, or null for none. */
  readonly selected: BuilderItem | null;
  /** Everything wrong with the current document (`findProblems`). */
  readonly problems: readonly Problem[];
  /** Whether there is a step to undo. */
  readonly canUndo: boolean;
  /** Whether there is an undone step to redo. */
  readonly canRedo: boolean;
  /** The palette entries in effect. */
  readonly palette: readonly PaletteEntry[];
  /** The widgets in effect. */
  readonly widgets: WidgetRegistry;
  /** The registry in effect. */
  readonly registry: ModelRegistry;
  /** The codec in effect. */
  readonly codec: BuilderCodec;
  /** What an import is checked against (the registry and the widget types). */
  readonly importOptions: ImportOptions;
  /** The id factory in effect. */
  readonly newId: IdFactory;
  /** The translations setting, when the host gave one. */
  readonly translations: BuilderTranslations | undefined;
  /** The preview's language (`"en"` without translations). */
  readonly previewLocale: string;
  /** The form's built-in words in the preview's language. */
  readonly previewMessages: Translator;
  /** Picks the preview's language. */
  readonly setPreviewLocale: (locale: string) => void;
}
/** Run a builder: state, dispatch and everything derived from the current document. */
export declare function useFormBuilder(options?: FormBuilderOptions): FormBuilderApi;
/** Puts a builder in context for the pieces below. Pass `builder` from `useFormBuilder`, or `options` to make one here. */
export declare function FormBuilderProvider({ builder, children, ...options }: FormBuilderOptions & {
  /** A builder from `useFormBuilder`; when given, the options are ignored. */
  readonly builder?: FormBuilderApi;
  /** The builder's parts. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The builder in context; throws outside `FormBuilderProvider` / `FormBuilder`. */
export declare function useBuilder(): FormBuilderApi;
//#endregion