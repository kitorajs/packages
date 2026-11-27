import { BuilderDoc } from "./types.js";
//#region src/core/problems.d.ts
/** One thing wrong with the form, on one item. */
export interface Problem {
  /** The builder id of the item the problem is on. */
  readonly itemId: string;
  /** What is wrong, as one sentence for the panel. */
  readonly message: string;
}
/** Whether `name` is a plain path the engine can read: letters, digits and `_`, dot-separated, not starting with a digit. */
export declare function isValidName(name: string): boolean;
/** Every problem in `doc`: duplicate or invalid names, conditions on missing fields, choice fields with no options, empty steps and sections. */
export declare function findProblems(doc: BuilderDoc): Problem[];
//#endregion