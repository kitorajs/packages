import { FormDef } from "../core/model/types.js";
import { PostedValues } from "../core/form-state.js";
import "../core/index.js";
//#region src/server/intent.d.ts
/** The `$intent` a post carries (the clicked button's value), if any. A malformed value counts as an intent (so it never submits). */
export declare function formIntent(formData: FormData): string | undefined;
/**
 * Apply an intent to posted values. Unknown, malformed, out-of-range or
 * out-of-bounds (`min`/`max`) intents leave the values unchanged.
 */
export declare function applyIntent(def: FormDef, values: PostedValues, raw: string): PostedValues;
//#endregion