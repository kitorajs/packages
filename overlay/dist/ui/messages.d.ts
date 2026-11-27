import { OverlayMessages } from "../react/messages.js";
import "../react/index.js";
//#region src/ui/messages.d.ts
/** The presets' and specials' strings (confirm, sheet, lightbox, command palette, side panel), on top of the binding's `overlay.*` catalog. */
export interface OverlayUiMessages {
  /** Type-to-confirm prompt; `{text}` is replaced with the required text. */
  readonly typeToConfirm: string;
  /** Shown on the action button after a failed async action. */
  readonly retry: string;
  /** Fallback message when an async action threw something that is not an Error. */
  readonly actionFailed: string;
  /** Accessible name of a sheet's resize grip. */
  readonly resize: string;
  /** Lightbox previous / next buttons. */
  readonly previous: string;
  readonly next: string;
  /** Lightbox counter; `{index}` and `{count}` are replaced (1-based). */
  readonly counter: string;
  /** Accessible name of the lightbox when the caller gave no `title`. */
  readonly lightbox: string;
  /** Label of the lightbox thumbnail strip. */
  readonly thumbnails: string;
  /** Command palette accessible name, input placeholder and no-match text. */
  readonly commandPalette: string;
  readonly searchCommands: string;
  readonly noCommands: string;
  /** Accessible name of a side panel's resize grip. */
  readonly resizePanel: string;
  /** The close button of a field's bottom sheet (`FieldSheet`). */
  readonly done: string;
}
/** The English defaults of `OverlayUiMessages`. */
export declare const DEFAULT_OVERLAY_UI_MESSAGES: OverlayUiMessages;
/** The whole overlay catalog: the binding's strings plus the presets'. */
export type AllOverlayMessages = OverlayMessages & OverlayUiMessages;
/** The whole overlay catalog with `override`'s keys over the English defaults, for one partial object covering both layers. */
export declare function resolveUiMessages(override?: Partial<AllOverlayMessages>): AllOverlayMessages;
/** Every overlay key (binding + presets) as the shared catalog's `overlay` namespace. */
export declare const OVERLAY_UI_MESSAGES: import("@kitora/i18n/core").MessageNamespace<import("@kitora/i18n/core").CatalogShape<{
  confirmTitle: string;
  confirmDescription: string;
  confirmDiscard: string;
  confirmCancel: string;
  close: string;
  confirm: string;
  cancel: string;
  ok: string;
  submit: string;
  typeToConfirm: string;
  retry: string;
  actionFailed: string;
  resize: string;
  previous: string;
  next: string;
  counter: string;
  lightbox: string;
  thumbnails: string;
  commandPalette: string;
  searchCommands: string;
  noCommands: string;
  resizePanel: string;
  done: string;
}>>;
/** The resolved strings the ui surfaces draw; `OverlayUiProvider` fills it, a surface of your own reads it with {@link useUiMessages}. */
export declare const UiMessagesContext: import("react").Context<AllOverlayMessages>;
/** The overlay kit's strings (Close, Cancel, OK, …) in the provider's locale. */
export declare function useUiMessages(): AllOverlayMessages;
//#endregion