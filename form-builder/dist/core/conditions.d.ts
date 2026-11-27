import { Cond, Json } from "@kitora/form/core";
//#region src/core/conditions.d.ts
/** Operators the panel offers; the label is what the menu shows. */
export declare const CONDITION_OPS: {
  readonly eq: "is";
  readonly neq: "is not";
  readonly gt: "is greater than";
  readonly lt: "is less than";
  readonly filled: "is filled";
  readonly empty: "is empty";
};
/** A condition operator the panel offers, a key of `CONDITION_OPS`. */
export type ConditionOp = keyof typeof CONDITION_OPS;
/** Operators that compare against a value (the others take none). */
export declare const VALUE_OPS: ReadonlySet<ConditionOp>;
/** A condition the panel can edit as "field · operator · value". */
export interface SimpleCondition {
  /** The name of the field the condition reads. */
  readonly field: string;
  /** How the field's value is compared. */
  readonly op: ConditionOp;
  /** Compared value (string, number or boolean); unused by `filled` / `empty`. */
  readonly value?: string | number | boolean;
}
/** The JSON Logic expression for a simple condition. */
export declare function toExpr(c: SimpleCondition): Cond;
/** Read an expression back as a simple condition; null when it is anything richer. */
export declare function parseCondition(expr: Cond | undefined): SimpleCondition | null;
/** One-line reading of a condition for the canvas ("when plan is pro"). */
export declare function describeCondition(expr: Cond | undefined): string;
/** Coerce the text a user typed into the value a condition on a field of `type` should compare. */
export declare function coerceConditionValue(text: string, type: string | undefined): Json;
//#endregion