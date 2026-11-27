import "./context.js";
import * as React from "react";
//#region src/react/field/register-control.d.ts
/** What `useRegisterFieldControl` takes: the control's id, its value (or a getter), and whether it registers at all. */
export interface UseRegisterFieldControlParameters {
  enabled?: boolean | undefined;
  getValue?: (() => unknown) | undefined;
  id: string | undefined;
  value?: unknown;
}
/** A control's side: register it with the enclosing Field while mounted (and `enabled`). */
export declare function useRegisterFieldControl(controlRef: React.RefObject<HTMLElement | null>, params: UseRegisterFieldControlParameters): void;
//#endregion