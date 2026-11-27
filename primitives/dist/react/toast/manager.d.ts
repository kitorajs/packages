import { UseToastManagerReturnValue } from "./types.js";
//#region src/react/toast/manager.d.ts
/** Returns the array of toasts and the methods to manage them. Must be inside `<Toast.Provider>`. */
export declare function useToastManager<Data extends object = any>(): UseToastManagerReturnValue<Data>;
//#endregion