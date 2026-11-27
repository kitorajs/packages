//#region src/ui/table-look.d.ts
/** The rule under a header row. */
export declare const HEAD_RULE = "border-[color:var(--dk-table-kit-divider,var(--color-border))]";
/** The header row's height (`auto`: as tall as its labels and padding). */
export declare const HEAD_HEIGHT = "h-[var(--dk-table-kit-head-h,auto)]";
/** The header labels' weight. */
export declare const HEAD_WEIGHT = "[font-weight:var(--dk-table-kit-head-weight,500)]";
/** The rule under a body row. */
export declare const ROW_RULE = "border-[color:var(--dk-table-kit-divider,color-mix(in_oklab,var(--color-border)_60%,transparent))]";
/** A row under the pointer. */
export declare const ROW_HOVER = "hover:bg-[color:var(--dk-table-kit-hover,color-mix(in_oklab,var(--color-muted)_40%,transparent))]";
/** A selected row. */
export declare const ROW_SELECTED = "bg-[color:var(--dk-table-kit-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent))]";
/** Every other body row: the stripe laid over the row's own fill as an image layer (none by default). */
export declare const ROW_STRIPE = "even:[background-image:linear-gradient(var(--dk-table-kit-stripe,transparent),var(--dk-table-kit-stripe,transparent))]";
/** The same stripe for a row that knows it is an odd one out (the virtual grid's rows are not siblings in row order). */
export declare const ROW_STRIPE_LAYER = "[background-image:linear-gradient(var(--dk-table-kit-stripe,transparent),var(--dk-table-kit-stripe,transparent))]";
/**
 * A pinned cell of a selected row: the selection over the card colour as one opaque colour, so the sticky cell does not
 * let the cells it covers show through (the adapter writes the opaque copy; the grid's own is primary at 8% in the card).
 */
export declare const PINNED_SELECTED = "bg-[var(--dk-table-kit-selected-pinned,color-mix(in_oklab,var(--color-primary)_8%,var(--color-card)))]";
//#endregion