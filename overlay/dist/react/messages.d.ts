//#region src/react/messages.d.ts
/** Every user-visible string the binding renders; hosts override any subset via `OverlayProvider messages`. */
export interface OverlayMessages {
  /** Title of the "unsaved changes" confirm a dirty guard asks for. */
  readonly confirmTitle: string;
  readonly confirmDescription: string;
  /** The action that lets the close go ahead. */
  readonly confirmDiscard: string;
  /** The action that keeps the guarded overlay open. */
  readonly confirmCancel: string;
  /** Default label of `Overlay.Close` when it has no children. */
  readonly close: string;
  /**
   * Generic action labels shared by the imperative sugar (`confirm`/`alert`/
   * `prompt`/`choose`) and the styled Confirm/Choose presets. They live in the
   * binding's catalog, not the presets', because the imperative layer may read
   * only this layer; `OverlayUiMessages` extends this, so one `messages` object
   * on `OverlayUiProvider` / `EnsureOverlayUi` relabels all of them.
   */
  readonly confirm: string;
  readonly cancel: string;
  /** `alert()`'s acknowledge button. */
  readonly ok: string;
  /** `prompt()`'s submit button. */
  readonly submit: string;
}
/** The English fallback for every key; a provider merges its `messages` over this, key by key. */
export declare const DEFAULT_OVERLAY_MESSAGES: OverlayMessages;
/**
 * The binding's keys as the shared catalog's `overlay` namespace (the styled layer's
 * `OVERLAY_UI_MESSAGES` is the same namespace with its own keys added).
 */
export declare const OVERLAY_MESSAGES: import("@kitora/i18n/core").MessageNamespace<import("@kitora/i18n/core").CatalogShape<{
  confirmTitle: string;
  confirmDescription: string;
  confirmDiscard: string;
  confirmCancel: string;
  close: string;
  confirm: string;
  cancel: string;
  ok: string;
  submit: string;
}>>;
/** The defaults with a host's partial override on top; an explicit `undefined` keeps the default. */
export declare function resolveMessages(override?: Partial<OverlayMessages>): OverlayMessages;
//#endregion