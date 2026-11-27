import { ToastManager } from "../../core/toast-manager.js";
import * as React from "react";
//#region src/react/toast/provider.d.ts
export interface ToastProviderProps {
  /** The app, including the viewport and every part that calls `useToastManager()`. */
  children?: React.ReactNode;
  /** The default amount of time (in ms) before a toast is auto dismissed. A value of `0` prevents it being dismissed automatically. @default 5000 */
  timeout?: number | undefined;
  /** The maximum number of toasts that can be displayed at once. When the limit is reached, the oldest toast is marked `limited` to make room for the new one. @default 3 */
  limit?: number | undefined;
  /** A global manager for toasts to use outside of a React component. */
  toastManager?: ToastManager<any> | undefined;
}
/** Provides a context for creating and managing toasts. Renders no element. */
export declare function ToastProvider(props: ToastProviderProps): React.ReactElement;
export declare namespace ToastProvider {
  var displayName: string;
}
export declare namespace ToastProvider {
  type Props = ToastProviderProps;
}
//#endregion