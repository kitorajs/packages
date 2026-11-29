//#region src/fields/layout-model.d.ts
/** A responsive breakpoint: `base` (every width) or a Tailwind breakpoint from `sm` to `xl`. */
export type Breakpoint = "base" | "sm" | "md" | "lg" | "xl";
/** A grid column count, 1 to 6. */
export type ColCount = 1 | 2 | 3 | 4 | 5 | 6;
/** How many grid columns a cell covers: a count, or `full` for the whole row. */
export type Span = ColCount | "full";
/** A single value for every width, or one value per breakpoint (`{ base: 1, md: 2 }`). */
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>;
/** Tailwind classes for a responsive column count / span / gap. Literal class tables (not template strings) so Tailwind's scanner sees every class. */
export declare const resolveCols: (cols: Responsive<ColCount>) => string;
/** Tailwind `col-span` classes for a responsive {@link Span}. */
export declare const resolveSpan: (span: Responsive<Span>) => string;
/** The form's field gap as a class: `--form-field-gap` (set per field density), else four theme spacing units (fields/field-config DEFAULT_FIELD_GAP). */
export declare const FIELD_GAP_CLASS = "gap-[var(--form-field-gap,calc(var(--spacing,0.25rem)*4))]";
/** Tailwind `gap` class for a gap step (0, 1, 2, 3, 4, 6 or 8); any other step falls back to `gap-4`. */
export declare const resolveGap: (gap: number) => string;
//#endregion