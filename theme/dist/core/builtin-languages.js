import { KITORA_LANGUAGE } from "./languages.js";
import { GNOME_LANGUAGE } from "./languages/gnome.js";
import { MACOS_LANGUAGE } from "./languages/macos.js";
import { MATERIAL_LANGUAGE } from "./languages/material.js";
import { RETRO_LANGUAGE } from "./languages/retro.js";
import { TERMINAL_LANGUAGE } from "./languages/terminal.js";
import { WINDOWS_LANGUAGE } from "./languages/windows.js";
//#region src/core/builtin-languages.ts
/** The built-ins with their data, default first (a registry with all of them up front: `createLanguageRegistry(BUILTIN_LANGUAGES)`). */
const BUILTIN_LANGUAGES = [
	KITORA_LANGUAGE,
	MACOS_LANGUAGE,
	WINDOWS_LANGUAGE,
	MATERIAL_LANGUAGE,
	GNOME_LANGUAGE,
	RETRO_LANGUAGE,
	TERMINAL_LANGUAGE
];
//#endregion
export { BUILTIN_LANGUAGES, GNOME_LANGUAGE, MACOS_LANGUAGE, MATERIAL_LANGUAGE, RETRO_LANGUAGE, TERMINAL_LANGUAGE, WINDOWS_LANGUAGE };
