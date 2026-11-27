import { FormStore } from "../core/store.js";
import { FormState } from "../core/form-state.js";
import "../core/index.js";
//#region src/react/server-state.d.ts
/** True inside a `<Form action>`: array Add/Remove render as `$intent` submit buttons (no-JS round trip). */
export declare const ProgressiveFormContext: import("react").Context<boolean>;
type Waiter = (state: FormState) => void;
/** `<Form action>`: the next FormState for `store` settles this submit. */
export declare function awaitServerState(store: object, waiter: Waiter): void;
/** Posted values over the defaults: objects merge key by key, arrays and leaves are replaced (a post holds every row). */
export declare function mergePosted<T extends object>(defaults: T, posted: Record<string, unknown>): T;
/**
 * Deliver a FormState to `store`: to the submit waiting for it (JS path), or
 * merged in place (no-JS path). Returns which path it took.
 */
export declare function deliverServerState<T extends object, TOut, R>(store: FormStore<T, TOut, R>, state: FormState<R>): "awaited" | "restored";
//#endregion
export {};