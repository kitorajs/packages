import { CollectionItem } from "./model.js";
//#region src/core/tree.d.ts
/** A tree checkbox's state (`aria-checked` true / false / mixed). */
export declare const CHECK_STATES: readonly ["checked", "unchecked", "mixed"];
/** A tree checkbox's state: `checked`, `unchecked` or `mixed`. */
export type CheckState = (typeof CHECK_STATES)[number];
/** The enabled leaves under `item` (the item itself when it has no loaded children). */
export declare function leafIds<T extends CollectionItem<T>>(item: T): string[];
/** Derived from the checked leaves: all checked, none, or some. */
export declare function checkState<T extends CollectionItem<T>>(item: T, checked: ReadonlySet<string>): CheckState;
/** Toggling a checkbox: a fully checked item clears its leaves, anything else checks them all. */
export declare function toggleChecked<T extends CollectionItem<T>>(item: T, checked: ReadonlySet<string>): Set<string>;
/**
 * The columns a cascader shows for an open path: the roots, then the children
 * of each item on the path that has them.
 */
export declare function cascadeColumns<T extends CollectionItem<T>>(roots: readonly T[], path: readonly string[]): T[][];
/** A copy of the tree with `children` set on the item `id` (async loading lands here). */
export declare function withChildren<T extends CollectionItem<T>>(items: readonly T[], id: string, children: readonly T[]): T[];
/** Children fetched by `loadChildren`, keyed by the branch id they belong to (in load order, so a nested branch follows its parent). */
export type LoadedChildren<T> = ReadonlyMap<string, readonly T[]>;
/**
 * `items` with every loaded branch's children grafted on. The one place a
 * tree and its lazy loads become a single tree, so a picker's labels, paths
 * and check states read exactly the nodes its tree view shows.
 */
export declare function withLoaded<T extends CollectionItem<T>>(items: readonly T[], loaded: LoadedChildren<T>): readonly T[];
/**
 * The checked leaf ids after a lazy branch's children arrive. Before the load
 * the branch counted as its own leaf, so checking it stored the branch id;
 * once it has children that id names nothing (`leafIds` no longer returns it)
 * and would sit in the value as a stale pick while the branch reads
 * unchecked. So a checked branch hands its check down: its id leaves the value
 * and every enabled leaf under the new children joins it, after which the
 * branch derives "checked" from them like any loaded branch. An unchecked
 * branch, or a load that came back empty (the branch stays a leaf), returns
 * `checked` itself so a caller can skip the update by identity.
 */
export declare function inheritCheck<T extends CollectionItem<T>>(checked: readonly string[], branchId: string, children: readonly T[]): readonly string[];
//#endregion