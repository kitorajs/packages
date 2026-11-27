import { DesignLanguage } from "./language.js";
import { GNOME_LANGUAGE } from "./languages/gnome.js";
import { MACOS_LANGUAGE } from "./languages/macos.js";
import { MATERIAL_LANGUAGE } from "./languages/material.js";
import { RETRO_LANGUAGE } from "./languages/retro.js";
import { TERMINAL_LANGUAGE } from "./languages/terminal.js";
import { WINDOWS_LANGUAGE } from "./languages/windows.js";
//#region src/core/builtin-languages.d.ts
/** The built-ins with their data, default first (a registry with all of them up front: `createLanguageRegistry(BUILTIN_LANGUAGES)`). */
export declare const BUILTIN_LANGUAGES: readonly DesignLanguage[];
//#endregion
export { GNOME_LANGUAGE, MACOS_LANGUAGE, MATERIAL_LANGUAGE, RETRO_LANGUAGE, TERMINAL_LANGUAGE, WINDOWS_LANGUAGE };