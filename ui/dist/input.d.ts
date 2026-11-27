import * as React from "react";
//#region src/input.d.ts
/**
 * The input's look, shared with the parts that draw an `<input>` of their own (the number field and the one-time-code field), so the
 * default look is one string. Design-language slot `input`: height, radius, fill, bevel and focus ring read
 * `var(--dk-input-…, <Kitora value>)`, so the default look is unchanged (see button.tsx).
 */
export declare const inputClassName = "h-[var(--dk-input-h,calc(var(--spacing)*8))] w-full min-w-0 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-[color:var(--dk-input-bg,transparent)] shadow-[shadow:var(--dk-input-shadow,0_0_#0000)] px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-[color:var(--dk-input-focus-border,var(--ring))] focus-visible:ring-[length:var(--dk-input-ring-w,3px)] focus-visible:inset-shadow-[var(--dk-input-focus-line,0_0_#0000)] focus-visible:outline-hidden focus-visible:ring-[color:var(--dk-input-ring,var(--ring))] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-[color:var(--dk-input-bg,color-mix(in_oklab,var(--input)_30%,transparent))] dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";
/** The opt-in heights. `default` is today's height; leaving `size` unset renders exactly as before (no `data-size`). */
export type InputSize = "sm" | "default" | "lg";
/**
 * Height per opt-in size, from the `input` slot (`--dk-input-h-sm` / `--dk-input-h` / `--dk-input-h-lg`) with Kitora's
 * 28px / 32px / 36px as fallbacks. Applied only when `size` is passed, so the shared `inputClassName` string (pinned by the
 * primitives baseline and reused by the number and one-time-code fields) stays the same; tailwind-merge drops the base
 * height in favour of this one. Exported for the parts that draw the same box (InputGroup, SearchInput).
 */
export declare const inputSizeClassName: Readonly<Record<InputSize, string>>;
/**
 * The read-only look: a muted fill so a value that cannot be edited does not look editable. Added only while `readOnly`
 * is set (a base class, not a `read-only:` variant, because `:read-only` also matches disabled and non-text inputs such
 * as `type="file"`); the disabled fill still wins through its own variant. The focus ring is today's. The fill is the
 * `input` slot's `readOnly` field (`--dk-input-readonly-bg`, per scheme like `--dk-input-bg`, so the `dark:` copy
 * replaces the dark field fill too) with Kitora's `bg-muted/40` as the fallback; the text area reuses it.
 */
export declare const inputReadOnlyClassName = "bg-[color:var(--dk-input-readonly-bg,color-mix(in_oklab,var(--muted)_40%,transparent))] dark:bg-[color:var(--dk-input-readonly-bg,color-mix(in_oklab,var(--muted)_40%,transparent))]";
export type InputProps = Omit<React.ComponentProps<"input">, "size"> & {
  /**
   * Opt-in height (`data-size`): `"sm"`, `"default"` or `"lg"`. Unset keeps today's markup. A number is still the native
   * `size` attribute (width in characters), so hosts that spread `<input>` props into `Input` keep type-checking and working.
   */
  size?: InputSize | number;
};
/** A single-line text field with opt-in heights and a muted read-only look; `Input` from @kitora/primitives. */
declare function Input({ className, type, size: sizeProp, readOnly, ...props }: InputProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Input };