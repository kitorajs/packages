import { DesignLanguage } from "../language.js";
//#region src/core/languages/macos.d.ts
/**
 * macOS (Sonoma-era AppKit). Colours are generated from a system-style blue, so every text pair is
 * contrast-checked. The seed is deeper than AppKit's #007AFF (about 4:1 on white): brand-coloured text
 * on a 10% brand tint (a soft button, a selected nav pill) needs that margin to keep 4.5:1 (axe found
 * it at 0.6). In dark mode fills are light with dark labels, Kitora's dark-scheme rule. Greys are
 * neutral (no tint).
 */
export declare const MACOS_LANGUAGE: DesignLanguage;
//#endregion