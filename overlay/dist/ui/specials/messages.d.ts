import { OverlayUiMessages } from "../messages.js";
//#region src/ui/specials/messages.d.ts
/** The catalog keys the specials read. */
export type SpecialsMessages = Pick<OverlayUiMessages, "previous" | "next" | "counter" | "lightbox" | "thumbnails" | "commandPalette" | "searchCommands" | "noCommands" | "resizePanel">;
/** The English defaults of the specials' strings. */
export declare const DEFAULT_SPECIALS_MESSAGES: SpecialsMessages;
/** The specials' strings from the provider's merged catalog. */
export declare function useSpecialsMessages(): SpecialsMessages;
/** `{name}` placeholders → values; an unknown placeholder is left as written so a typo is visible, not blank. */
export declare function formatMessage(template: string, values: {
  readonly [key: string]: string | number;
}): string;
//#endregion