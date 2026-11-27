//#region src/ui/surfaces.ts
/** A panel: the language's card corner, fill and edge, else the kit's `rounded-lg border bg-card`. */
const CARD_SURFACE = "rounded-[var(--dk-card-kit-radius,var(--radius-lg))] border border-[color:var(--dk-card-kit-edge,var(--color-border))] bg-[color:var(--dk-card-kit-bg,var(--color-card))]";
/** A media tile: the card's corner and edge around the page-coloured thumbnail well, else the kit's `rounded-lg border`. */
const TILE_FRAME = "rounded-[var(--dk-card-kit-radius,var(--radius-lg))] border border-[color:var(--dk-card-kit-edge,var(--color-border))]";
//#endregion
export { CARD_SURFACE, TILE_FRAME };
