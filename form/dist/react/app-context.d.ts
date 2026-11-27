import { JsonObject } from "../core/model/types.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/react/app-context.d.ts
export interface AppContextProviderProps {
  /** JSON-only app state the forms below may read (`{ plan: "pro", accountLinked: true }`). */
  value: JsonObject;
  /** The subtree whose forms read this context. */
  children: ReactNode;
}
/** Give every `useForm` below this app context (merged under each form's own `context`). */
export declare function AppContextProvider({ value, children }: AppContextProviderProps): import("react/jsx-runtime").JSX.Element;
/** The app context provided above (undefined when none) — what `useForm` merges under `config.context`. */
export declare function useProvidedAppContext(): JsonObject | undefined;
//#endregion