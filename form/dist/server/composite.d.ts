import { FormDef } from "../core/model/types.js";
import { ModelRegistry } from "../core/model/registry.js";
import { ModelLoader } from "../core/model/runtime.js";
import { PostedValues } from "../core/form-state.js";
import "../core/index.js";
//#region src/server/composite.d.ts
/** The template registry and lazy loaders `applyCompositePosts` needs to rebuild the model on the server, same as the client store's. */
export interface ApplyCompositeOptions {
  registry?: ModelRegistry;
  loaders?: Readonly<Record<string, ModelLoader>>;
}
/**
 * The decoded `values` with every posted composite key applied through its
 * `write` steps (in post order). Keys that name no composite of `def` are
 * ignored; a post without composite keys returns `values` unchanged.
 */
export declare function applyCompositePosts(def: FormDef, values: PostedValues, formData: FormData, opts?: ApplyCompositeOptions): PostedValues;
//#endregion