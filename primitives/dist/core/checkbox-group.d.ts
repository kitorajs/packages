//#region src/core/checkbox-group.d.ts
/** Where the parent's three-press cycle stands: `mixed` (hand-picked), then `on` (all), then `off` (none). */
export type ParentCycleStatus = "mixed" | "on" | "off";
/** What the parent checkbox looks like for a value. */
export interface ParentCheckboxState {
  /** Whether the parent shows as checked: every child is ticked. */
  checked: boolean;
  /** Whether the parent shows as mixed: some children are ticked but not all. */
  indeterminate: boolean;
}
/** The parent's state from counts: checked when every child is ticked, indeterminate when some but not all are. */
export declare function parentCheckboxStateOfCount(total: number, ticked: number): ParentCheckboxState;
/** The parent's state: checked when every child is ticked, indeterminate when some but not all are. */
export declare function parentCheckboxState(allValues: readonly string[], value: readonly string[]): ParentCheckboxState;
/** The same three states under the names a grant matrix uses: `all`, `some` (the mixed one) or `none` (also when there is nothing to tick). */
export type ParentTriState = "all" | "some" | "none";
/** All, some or none of `total` ticked: the one reading of "a parent over many boxes" the form kit's permission matrix and auth's role matrix share. */
export declare function parentTriState(total: number, ticked: number): ParentTriState;
/** What the parent keeps between presses. */
export interface ParentCycle {
  /** The group's value the last time a child (not the parent) changed it: the hand-picked set the cycle returns to. */
  picked: readonly string[];
  /** Where the three-press cycle stands. */
  status: ParentCycleStatus;
}
/** What `toggleParent` needs to work out the group's next value when the parent is activated. */
export interface ParentToggleInput {
  /** The value of every child checkbox in the group. */
  allValues: readonly string[];
  /** The group's current value. */
  value: readonly string[];
  /** What the parent kept from its last press. */
  cycle: ParentCycle;
  /** Whether the child with this value is disabled. */
  isDisabled: (childValue: string) => boolean;
}
/** The group's next value after the parent is activated, and the cycle to keep. */
export declare function toggleParent({ allValues, value, cycle, isDisabled }: ParentToggleInput): {
  value: string[];
  cycle: ParentCycle;
};
/** The group's value after the child `childValue` is ticked or cleared, and the cycle to keep (a hand arrangement resets the parent's cycle). */
export declare function toggleChild(value: readonly string[], childValue: string, checked: boolean): {
  value: string[];
  cycle: ParentCycle;
};
/** The id of the root element (the `role="checkbox"`) of the child checkbox `childValue` under the parent `parentId`; the parent's `aria-controls` lists them. A child's hidden input has its own id, which a label's `for` points at. */
export declare function parentChildId(parentId: string, childValue: string): string;
/** The parent's `aria-controls`: the ids of every child. */
export declare function parentControls(parentId: string, allValues: readonly string[]): string;
/** Two arrays hold the same items in the same order. */
export declare function sameItems(a: readonly unknown[], b: readonly unknown[]): boolean;
//#endregion