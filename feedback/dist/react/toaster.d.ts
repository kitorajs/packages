import { PromiseMessages, Toast, ToastInput, ToastPatch, ToastStore, ToastStoreOptions } from "../core/toast.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/react/toaster.d.ts
/** A toast as the React layer holds it: its title and description are React nodes. */
export type ReactToast = Toast<ReactNode>;
/** What `toast.message` takes: a {@link ToastInput} whose content is React nodes. */
export type ReactToastInput = ToastInput<ReactNode>;
/** Options for a typed shortcut: everything but the title and type. */
export type ToastOptions = Omit<ReactToastInput, "title" | "type">;
/** Options for `toast.custom`: a plain-text `title` is optional (it names the toast for the urgent announcement of a `high` priority one). */
export interface CustomToastOptions extends Omit<ToastOptions, "render"> {
  readonly title?: string;
}
/** Options for `toast.undoable`, the confirm-free destructive pattern. */
export interface UndoableOptions extends Omit<ToastOptions, "action" | "onDismiss"> {
  readonly title: string;
  /** Applied right away (hide the rows, mark archived). */
  readonly run?: () => void;
  /** The real, irreversible work; runs when the window closes without an undo. */
  readonly commit: () => void;
  /** Puts things back; runs instead of `commit` when Undo is pressed. */
  readonly undo: () => void;
  /** Label of the undo button. Default "Undo". */
  readonly undoLabel?: string;
  /** Toast shown after an undo; `false` shows none. Default "Restored". */
  readonly undoneTitle?: string | false;
}
/** How long an undoable toast stays up by default, ms: long enough to reach for Undo. */
export declare const UNDO_WINDOW_MS = 6000;
/** How long the "Restored" confirmation stays up, ms. */
export declare const UNDONE_TOAST_MS = 2500;
type Shortcut = (title: ReactNode, options?: ToastOptions) => string;
/** A toaster: call it (or `.success`, `.error` and the other types) to raise a toast; it also updates, dismisses and holds the store. */
export interface ToasterApi {
  (title: ReactNode, options?: ToastOptions): string;
  readonly store: ToastStore<ReactNode>;
  readonly success: Shortcut;
  readonly info: Shortcut;
  readonly warning: Shortcut;
  readonly error: Shortcut;
  readonly loading: Shortcut;
  readonly message: (input: ReactToastInput) => string;
  /**
   * One toast drawn by `render` (it gets the toast; use `useToastCard()` and the `ToastCard` parts inside for its close button or actions). Never deduped unless
   * `dedupeKey` is given. Returns the id.
   */
  readonly custom: (render: (toast: ReactToast) => ReactNode, options?: CustomToastOptions) => string;
  readonly promise: <T>(promise: Promise<T>, messages: PromiseMessages<T>, options?: Omit<ToastOptions, "description" | "render">) => Promise<T>;
  readonly update: (id: string, patch: ToastPatch<ReactNode>) => void;
  /** Dismisses one toast, or every toast when called without an id. */
  readonly dismiss: (id?: string) => void;
  /** Runs `run` now and `commit` once the undo window closes; returns the toast id. */
  readonly undoable: (options: UndoableOptions) => string;
}
/** Creates a toaster with its own store; scope it to a subtree with `<ToastProvider>`. The app-wide one is `toast`. */
export declare function createToaster(options?: ToastStoreOptions): ToasterApi;
/**
 * The app-wide toaster behind the bare `toast()` import and a bare
 * `<Toaster />`. One per JS realm, like every imperative toast library: it is
 * the convenience path, and `createToaster()` plus `<ToastProvider>` is the
 * escape hatch for apps that want their own instance (tests, iframes, panels).
 */
export declare const toast: ToasterApi;
//#endregion
export {};