//#region src/core/toggle.d.ts
/** The state a toggle changes to when pressed. */
export declare function nextPressed(pressed: boolean): boolean;
/** True when `item` is one of the group's pressed values. */
export declare function isItemPressed<V>(value: readonly V[], item: V): boolean;
/**
 * The values after `item` was turned on or off (a pressed toggle, an open accordion item).
 * - single (`multiple` false): pressing an item on selects only it, pressing the pressed one off clears
 *   the group (a group may have nothing selected);
 * - `multiple`: pressing on appends the item (keeping press order), pressing off removes just that item.
 * Always a new array; values compare with `Object.is` semantics (`includes`).
 */
export declare function toggleValue<V>(current: readonly V[], item: V, pressed: boolean, multiple: boolean): V[];
//#endregion