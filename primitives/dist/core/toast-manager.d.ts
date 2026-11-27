import { ToastAddOptions, ToastFields, ToastPromiseOptions, ToastUpdateOptions } from "./toast.js";
//#region src/core/toast-manager.d.ts
/** One event a toast manager emits to its provider: the call that was made and its options. */
export interface ToastManagerEvent {
  readonly action: "add" | "close" | "update" | "promise";
  readonly options: any;
}
/** A toast manager: raises, updates and closes toasts from code outside React through the `Toast.Provider` it is given to. */
export interface ToastManager<T extends ToastFields = ToastFields> {
  /** The provider's way in; Base UI's name for it is kept, with its leading space (it marks the key private). */
  readonly " subscribe": (listener: (event: ToastManagerEvent) => void) => () => void;
  /** Raises a toast; returns its id. */
  readonly add: (options: ToastAddOptions<T>) => string;
  /** Closes the toast with `id`, or every toast without one. */
  readonly close: (id?: string) => void;
  /** Changes the toast with `id`. */
  readonly update: (id: string, updates: ToastUpdateOptions<T>) => void;
  /** Shows a loading toast for `promise` and turns it into its success or error toast when it settles; returns the promise. */
  readonly promise: <Value>(promise: Promise<Value>, options: ToastPromiseOptions<Value, T>) => Promise<Value>;
}
/** Creates a toast manager: one per app (or per provider), imported wherever a toast is raised. */
export declare function createToastManager<T extends ToastFields = ToastFields>(): ToastManager<T>;
//#endregion