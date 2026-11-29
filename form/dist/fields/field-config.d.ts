import { HelpDisplay } from "../core/model/types.js";
import { MessageCatalog, TranslateText } from "../core/messages.js";
import "../core/index.js";
import { RenderHelp } from "../react/help.js";
import "../react/index.js";
import { CSSProperties, ReactNode } from "react";
import { ContextualHelpDefaults } from "@kitora/ui/contextual-help";
import { MaskingMode } from "@kitora/ui/secret-input";
//#region src/fields/field-config.d.ts
/** Where a field's label sits: above the control, or beside it on the left. */
export type LabelPlacement = "top" | "left";
/** Field size step: control height, text size and the gap between fields. */
export type Density = "sm" | "md" | "lg";
/** Text direction set on the provider's wrapper. */
export type Direction = "ltr" | "rtl";
/** Extra class names per part of every `FieldShell` below a provider. */
export interface FieldSlotClassNames {
  /** Class for the field's outer wrapper. */
  root?: string;
  /** Class for the label. */
  label?: string;
  /** Class for the help text under the label. */
  description?: string;
  /** Class for the error message. */
  error?: string;
  /** Class for the warning message. */
  warning?: string;
  /** Class for the wrapper around the control. */
  control?: string;
}
/**
 * Single-key overrides of the message catalog (core/messages.ts) for the fields
 * below a provider: `{ "field.requiredMark": " (requis)" }`. The keys and
 * their English defaults live in `EN_MESSAGES`; a whole locale is set on the
 * form (`useForm({ messages: createTranslator(MESSAGE_BUNDLES.de) })`) or with
 * `<MessagesProvider translator>`.
 */
export type FieldMessages = Partial<MessageCatalog>;
/**
 * Where pickers (select, multi-select, date, time) open (H23): `auto` = a
 * popover from `md` up with a fine pointer, and a bottom sheet below `md` or
 * under a touch pointer (decided after mount, so server HTML is always the
 * popover variant); `popover` / `sheet` force one. The overlay kit's
 * `FIELD_OVERLAY_PREFERENCES`, the same rule the pickers' `DatePicker` reads.
 */
export declare const OVERLAY_SURFACE_PREFS: readonly ["auto", "popover", "sheet"];
/** One picker surface preference: `auto`, `popover` or `sheet` (see {@link OVERLAY_SURFACE_PREFS}). */
export type OverlaySurfacePref = (typeof OVERLAY_SURFACE_PREFS)[number];
/** Presentation config every field reads from the nearest `FieldConfigProvider`. */
export interface FieldConfig {
  /** Where labels sit. */
  labelPlacement: LabelPlacement;
  /** Field size step. */
  density: Density;
  /** Text direction of the fields. */
  dir: Direction;
  /** Render fields as static read-only values instead of interactive controls (B13). */
  readOnly: boolean;
  /** Extra class names per field part. */
  classNames: FieldSlotClassNames;
  /** Catalog overrides for the engine's built-in strings (read through `useMessages()`, which this provider feeds). */
  messages: FieldMessages;
  /** Picker surface (see {@link OVERLAY_SURFACE_PREFS}). */
  overlay: OverlaySurfacePref;
  /**
   * How every `SecretField` below hides its value unless the field says (`password` or `text`, see `SecretField`'s
   * `masking`). Unset by default, so `UIDefaultsProvider secretInput.masking` (then `"password"`) decides.
   */
  secretMasking?: MaskingMode;
  /** Draws the help of every field below unless its form or the field says otherwise (see `RenderHelp`). */
  renderHelp?: RenderHelp;
  /** Where field help shows unless the form or the field says: `popover` (a "?" beside the label) or `inline`. */
  helpDisplay: HelpDisplay;
  /** Defaults for every help button and panel below (`ContextualHelp` props: icon, size, side, width, arrow, words…); a field's help data wins. */
  helpProps: FieldHelpDefaults;
}
/**
 * The `ContextualHelp` props an app can set once for every field's help (`FieldConfigProvider helpProps`): the ui kit's
 * `ContextualHelpDefaults`, the same shape `UIDefaultsProvider contextualHelp` takes outside forms.
 */
export type FieldHelpDefaults = ContextualHelpDefaults;
/** The config every field reads when no `FieldConfigProvider` is mounted. */
export declare const DEFAULT_FIELD_CONFIG: FieldConfig;
/** The nearest field config (class slots and messages), or the default. */
export declare function useFieldConfig(): FieldConfig;
export interface FieldConfigProviderProps {
  /** Where labels sit; inherited from the parent provider (or `"top"`) when unset. */
  labelPlacement?: LabelPlacement;
  /** Field size step; inherited from the parent provider (or `"md"`) when unset. */
  density?: Density;
  /** Text direction, set on the wrapper; inherited from the parent provider (or `"ltr"`) when unset. */
  dir?: Direction;
  /** Whether fields render as static read-only values (B13); inherited from the parent provider when unset. */
  readOnly?: boolean;
  /** Extra class names per field part, shallow-merged over the parent's. */
  classNames?: FieldSlotClassNames;
  /** Message catalog overrides for the fields below, merged over the parent's. */
  messages?: FieldMessages;
  /** Where pickers open; inherited from the parent provider (or `"auto"`) when unset. */
  overlay?: OverlaySurfacePref;
  /**
   * How every `SecretField` below hides its value unless a field sets `masking`: `"password"` (a password input) or
   * `"text"` (a text input masked with CSS, which password managers leave alone); inherited from the parent provider when
   * unset. With no provider setting it, `UIDefaultsProvider secretInput.masking` decides, then `"password"`.
   */
  secretMasking?: MaskingMode;
  /** Draws the help of every field below unless its form or the field says otherwise; inherited from the parent provider. */
  renderHelp?: RenderHelp;
  /** Where field help shows (`popover` or `inline`); inherited from the parent provider (or `"popover"`) when unset. */
  helpDisplay?: HelpDisplay;
  /** Defaults for every help button and panel below, shallow-merged over the parent's (`classNames` and `labels` merge too). */
  helpProps?: FieldHelpDefaults;
  /**
   * The app's lookup for model texts written as `{ t, default }` (labels, descriptions, placeholders, option labels, rule
   * messages, help): `(key, defaultText, locale) => string | undefined`, in the form's locale, for every form below that
   * has no `translate` of its own; no entry = the text's `default`. Inherited from the parent provider when unset.
   */
  translate?: TranslateText;
  /** Theming tokens applied as CSS custom properties on the wrapper (e.g. { "--primary": "…" }). */
  tokens?: Record<string, string>;
  /** Class for the wrapper element. */
  className?: string;
  /** Inline style for the wrapper, applied after the gap variable and tokens. */
  style?: CSSProperties;
  /** The fields that read this config. */
  children: ReactNode;
}
/**
 * Provide field presentation config to everything below. Nests: only the props
 * you pass override the parent config; `classNames` shallow-merge. Renders a
 * wrapper that carries `dir` + theming-token CSS vars so native RTL + token
 * overrides take effect for all descendant fields.
 */
export declare function FieldConfigProvider({ labelPlacement, density, dir, readOnly, classNames, messages, overlay, secretMasking, renderHelp, helpDisplay, helpProps, translate, tokens, className, style, children }: FieldConfigProviderProps): import("react/jsx-runtime").JSX.Element;
/**
 * Static read-only rendering of a field value (B13 view mode). Used by FieldShell
 * when the field config is `readOnly`. Stays in the a11y tree (it's text, not a
 * disabled control), so the value is still announced.
 */
export declare function ReadOnlyValue({ value, placeholder, className, dir }: {
  /** The value to show; `null`, `""`, an empty array or `NaN` counts as empty. */
  value: ReactNode;
  /**
   * Shown, muted, when the value is empty.
   * @default "—"
   */
  placeholder?: ReactNode;
  /** Class for the wrapper. */
  className?: string;
  /** Direction of the value itself (an email, an IBAN: `"ltr"`); the value is bidi-isolated either way (H22). */
  dir?: "ltr" | "rtl" | "auto";
}): import("react/jsx-runtime").JSX.Element;
/**
 * Density → shell gap, label text size, and the size of the ui/* controls inside the shell.
 * `md` (the default) is the catalog's compact power-user scale: 13px text, h-7 controls, 4px
 * label gap. The control sizes are descendant selectors on the shell because the controls are the
 * shared ui/* primitives (h-8 by default); a selector one step more specific than theirs resizes
 * them without forking them. Custom catalog controls (date, time, tags…) are h-7 at the source.
 */
export declare function densityClasses(density: Density): {
  gap: string;
  label: string;
  control: string;
};
/** The CSS variable `<Form layout="stack">` spaces its fields with (react/components STACK_STYLE). */
export declare const FIELD_GAP_VAR = "--form-field-gap";
/**
 * The default gap between fields, the one source `<Form>`'s stack, `FormGrid`'s default and `Section` read (through
 * {@link FIELD_GAP_VAR}): four of the theme's spacing units, so it follows the theme's density (16px compact, about 19px
 * comfortable). A field's help line sits 4px under its control and this far over the next field, so it reads as the
 * field's own.
 */
export declare const DEFAULT_FIELD_GAP = "calc(var(--spacing, 0.25rem) * 4)";
/** Gap between fields per field density, in the theme's spacing units (`md` is {@link DEFAULT_FIELD_GAP}). */
export declare const FIELD_GAP: Readonly<Record<Density, string>>;
/** ui/* control sizing per density (input, textarea, input-group); selects take `size="sm"` at the source. */
export declare const CONTROL_SIZE_CLASS: Readonly<Record<Density, string>>;
//#endregion