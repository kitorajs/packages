import { TreeAccess } from "./tree.js";
//#region src/core/orgchart.d.ts
/** One person. Extra fields ride along in `T` for the card renderer. */
export interface OrgPerson {
  readonly id: string;
  readonly managerId: string | null;
  readonly name: string;
  readonly title?: string;
  readonly department?: string;
}
/** One person in the org tree `buildOrgForest` builds, with their direct reports. */
export interface OrgNode<T extends OrgPerson = OrgPerson> {
  /** The person this node stands for. */
  readonly person: T;
  /** Direct reports, in input order. */
  readonly children: readonly OrgNode<T>[];
}
/**
 * Build the forest from a flat list. A person whose manager is missing becomes a root, and a manager
 * cycle is broken at the first person met again, so bad HR data still renders.
 */
export declare function buildOrgForest<T extends OrgPerson>(people: readonly T[]): OrgNode<T>[];
/** Ids of everyone above `id`, nearest manager first. */
export declare function managersOf(people: readonly OrgPerson[], id: string): string[];
/** People matching `query` (case-insensitive, every word must hit some field). Empty query → []. */
export declare function searchOrg<T extends OrgPerson>(people: readonly T[], query: string, fields?: (p: T) => readonly (string | undefined)[]): string[];
/** The collapsed set with every manager of `ids` expanded, so all hits are visible. */
export declare function revealInOrg(people: readonly OrgPerson[], collapsed: ReadonlySet<string>, ids: readonly string[]): Set<string>;
/** Number of people under `node`, at any depth. */
export declare const reportCount: (node: OrgNode) => number;
/** Tree accessor for the layout: fixed card size, collapsed managers hide their reports. */
export declare function orgAccess<T extends OrgPerson>(collapsed: ReadonlySet<string>, card: {
  readonly w: number;
  readonly h: number;
}): TreeAccess<OrgNode<T>>;
/** A virtual root above a forest, so several top people lay out as one tree. */
export declare const ORG_ROOT_ID = "__org_root__";
//#endregion