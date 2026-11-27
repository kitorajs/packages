import { ChatFormatters } from "../core/formatters.js";
import { ReactNode } from "react";
//#region src/react/formatters.d.ts
/** Overrides some or all formatters for every chat part below; unset ones keep the parent's. */
export declare function ChatFormattersProvider({ formatters, children }: {
  /** The formatters to override; the ones left out keep the parent's. */
  readonly formatters: Partial<ChatFormatters>;
  /** The chat parts that use them. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The formatters in effect: the nearest provider's overrides over the defaults, which format in the locale and zone in
 * effect and measure "now" (when a part passes none) from the clock in effect.
 */
export declare function useChatFormatters(): ChatFormatters;
//#endregion