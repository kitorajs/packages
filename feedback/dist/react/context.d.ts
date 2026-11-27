import { ToastPosition } from "../core/toast.js";
import "../core/index.js";
import { ReactToast, ToasterApi } from "./toaster.js";
import { ReactNode } from "react";
//#region src/react/context.d.ts
/** Scopes a toaster to a subtree: `useToast()` and `<Toaster />` inside it use `toaster` instead of the app-wide `toast`. */
export declare function ToastProvider({ toaster, children }: {
  /** The toaster this subtree raises and shows toasts with, from `createToaster()`. */
  readonly toaster: ToasterApi;
  /** The subtree that uses `toaster`. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The nearest toaster: the provider's, else the app-wide one. */
export declare function useToast(): ToasterApi;
/** Every toast in a toaster (all positions, including queued and leaving ones), re-rendering on change. */
export declare function useToasts(toaster?: ToasterApi, position?: ToastPosition): readonly ReactToast[];
//#endregion