import { ToastFields } from "../../core/toast.js";
import { ToastPositionerProps } from "./anchored.js";
import * as React from "react";
//#region src/react/toast/types.d.ts
/** What `Toast.Positioner` takes from a toast: everything its own props do but the toast and an anchor that may be absent. */
export interface ToastManagerPositionerProps extends Omit<ToastPositionerProps, "anchor" | "toast"> {
  /** An element to position the toast against. */
  anchor?: Element | null | undefined;
}
/** One toast as `useToastManager().toasts` lists it (newest first). */
export interface ToastObject<Data extends object = any> extends ToastFields {
  /** The ref of the toast's root element, registered by `Toast.Root` (focus moves to it when a neighbour closes). */
  ref?: React.RefObject<HTMLElement | null> | undefined;
  /** The title of the toast. */
  title?: React.ReactNode;
  /** The description of the toast. */
  description?: React.ReactNode;
  /** The props for the action button (`children` is its label). */
  actionProps?: React.ComponentPropsWithoutRef<"button"> | undefined;
  /** The props forwarded to the positioner when rendering an anchored toast. */
  positionerProps?: ToastManagerPositionerProps | undefined;
  /** Custom data for the toast. */
  data?: Data | undefined;
}
type Managed = "id" | "ref" | "height" | "limited" | "queued" | "updateKey" | "count" | "createdAt" | "remaining" | "startedAt" | "transitionStatus";
/** What `toastManager.add()` takes: the toast's fields, and an optional id to update one in place. */
export interface ToastManagerAddOptions<Data extends object = any> extends Omit<ToastObject<Data>, Managed> {
  /** The unique identifier for the toast. Adding a toast with an existing ID updates it in place and refreshes its auto-dismiss timer. */
  id?: string | undefined;
}
/** What `toastManager.update()` takes: any of the toast's fields to change. */
export interface ToastManagerUpdateOptions<Data extends object = any> extends Partial<Omit<ToastObject<Data>, Managed>> {}
/** What `toastManager.promise()` takes: the toast to show while the promise is pending, and the ones for when it resolves or rejects. */
export interface ToastManagerPromiseOptions<Value, Data extends object = any> {
  loading: string | ToastManagerAddOptions<Data>;
  success: string | ToastManagerUpdateOptions<Data> | ((result: Value) => string | ToastManagerUpdateOptions<Data>);
  error: string | ToastManagerUpdateOptions<Data> | ((error: any) => string | ToastManagerUpdateOptions<Data>);
}
/** What `useToastManager()` returns: the toasts, newest first, and the functions that add, update, close and promise them. */
export interface UseToastManagerReturnValue<Data extends object = any> {
  toasts: ToastObject<Data>[];
  add: <T extends Data = Data>(options: ToastManagerAddOptions<T>) => string;
  close: (toastId?: string) => void;
  update: <T extends Data = Data>(toastId: string, options: ToastManagerUpdateOptions<T>) => void;
  promise: <Value, T extends Data = Data>(promise: Promise<Value>, options: ToastManagerPromiseOptions<Value, T>) => Promise<Value>;
}
//#endregion
export {};