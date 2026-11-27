import { UploadFormatters } from "../core/format.js";
import { ReactNode } from "react";
//#region src/react/format-context.d.ts
/** Supplies {@link UploadFormatters} to every upload component below it; missing keys fall back to the defaults. */
export declare function UploadFormatProvider({ formatters, children }: {
  /** The formatters to override; the rest keep their defaults. */
  readonly formatters: Partial<UploadFormatters>;
  /** The upload components that print with these formatters. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The formatters in effect (the nearest provider's, else the defaults). */
export declare function useUploadFormatters(): UploadFormatters;
//#endregion