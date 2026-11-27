//#region src/ui/motion.d.ts
/** Durations (ms). Short, like the OSes' "scale" effect rather than the genie. */
export declare const MINIMIZE_MS = 260;
/** How long a closed window takes to fade out, in ms. */
export declare const CLOSE_MS = 150;
/** Installs the animations for the nearest desktop. Render it once inside `WindowsProvider`. */
export declare function WindowMotion(): null;
//#endregion