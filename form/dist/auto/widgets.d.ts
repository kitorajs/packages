import { WidgetRegistry } from "./registry.js";
//#region src/auto/widgets.d.ts
/**
 * Every shipped field, by model type. Types whose field needs code a JSON
 * definition cannot carry (`asyncSelect` / `asyncMultiSelect` loaders, `codec`,
 * `captcha`'s provider)
 * are not here: register them with `extend` and the loader bound.
 */
export declare const defaultWidgets: WidgetRegistry;
//#endregion