//#region src/ui/page-size-choices.d.ts
/**
 * The page sizes a datagrid size picker offers: the given options, plus the current size when it is not one of them (a provider's
 * `defaultPageSize`, or `Infinity` for "All"), so the picker always shows what the grid uses, as the menu it replaced did.
 */
export declare function pageSizeChoices(options: readonly number[], current: number): readonly number[];
//#endregion