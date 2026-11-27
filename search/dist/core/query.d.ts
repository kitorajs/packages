//#region src/core/query.d.ts
/** The value types a field can have; each has its own operator list. */
export declare const FIELD_TYPES: readonly ["text", "number", "date", "boolean", "select"];
/** One of `FIELD_TYPES`. */
export type FieldType = (typeof FIELD_TYPES)[number];
/** One choice of a `select` field: the stored value and its shown label. */
export interface QueryFieldOption {
  readonly value: string;
  readonly label: string;
}
/** A field the builder offers. `select` fields list their `options`. */
export interface QueryField {
  readonly id: string;
  readonly label: string;
  readonly type: FieldType;
  readonly options?: readonly QueryFieldOption[];
}
/** Every operator. Which apply depends on the field type (`OPERATORS_BY_TYPE`). */
export declare const OPERATORS: readonly ["eq", "neq", "contains", "notContains", "startsWith", "endsWith", "gt", "gte", "lt", "lte", "between", "before", "after", "on", "in", "notIn", "isTrue", "isFalse", "isEmpty", "isNotEmpty"];
/** One of `OPERATORS`. */
export type Operator = (typeof OPERATORS)[number];
/** How many value inputs an operator takes: none, one, a range, or a list. */
export type OperatorArity = "none" | "one" | "two" | "many";
/** Each operator's label in the builder and how many value inputs it takes. */
export declare const OPERATOR_META: Readonly<Record<Operator, {
  readonly label: string;
  readonly arity: OperatorArity;
}>>;
/** Operators per field type, the first being the default for a new rule. */
export declare const OPERATORS_BY_TYPE: Readonly<Record<FieldType, readonly Operator[]>>;
/** A rule's value: nothing, a single string, a `[from, to]` range or a list. Kept as strings so inputs stay controlled. */
export type RuleValue = null | string | readonly [string, string] | readonly string[];
/** A leaf of the query tree: one field compared by one operator against a value. */
export interface QueryRule {
  readonly kind: "rule";
  readonly id: string;
  readonly field: string;
  readonly operator: Operator;
  readonly value: RuleValue;
}
/** How a group joins its children: all must match (`and`) or any (`or`). */
export declare const COMBINATORS: readonly ["and", "or"];
/** One of `COMBINATORS`. */
export type Combinator = (typeof COMBINATORS)[number];
/** A branch of the query tree: rules and nested groups joined by one combinator. */
export interface QueryGroup {
  readonly kind: "group";
  readonly id: string;
  readonly combinator: Combinator;
  /** Negates the whole group ("NOT (a AND b)"). */
  readonly not: boolean;
  readonly children: readonly QueryNode[];
}
/** A node of the query tree: a rule or a group. */
export type QueryNode = QueryRule | QueryGroup;
/** A process-unique node id. Hosts that persist trees may pass their own ids instead. */
export declare function nodeId(prefix?: string): string;
/** The empty value an operator starts with. */
export declare function emptyValue(operator: Operator): RuleValue;
/** A new rule on `field`, with the field type's first operator and its empty value. */
export declare function createRule(field: QueryField, id?: string): QueryRule;
/** A new group, by default an empty, non-negated AND group. */
export declare function createGroup(children?: readonly QueryNode[], combinator?: Combinator, id?: string): QueryGroup;
/**
 * The value a rule keeps when its operator changes from `from` to `to`. Same
 * arity keeps it ("contains" → "eq" keeps the text); one ↔ many carries the
 * single value across; anything else starts empty ("eq" → "between").
 */
export declare function carryValue(value: RuleValue, from: Operator, to: Operator): RuleValue;
/** Applies `edit` to the node with `id`; returns the same root object when the id is absent. */
export declare function updateNode(root: QueryGroup, id: string, edit: (node: QueryNode) => QueryNode): QueryGroup;
/** Appends `node` to the group `groupId`. */
export declare function addChild(root: QueryGroup, groupId: string, node: QueryNode): QueryGroup;
/** Removes the node `id` anywhere below the root (the root itself stays). */
export declare function removeNode(root: QueryGroup, id: string): QueryGroup;
/** Changes a rule's field, resetting operator and value when the type differs. */
export declare function setRuleField(rule: QueryRule, field: QueryField, previous: QueryField | undefined): QueryRule;
/** Changes a rule's operator, keeping the value when it still fits. */
export declare function setRuleOperator(rule: QueryRule, operator: Operator): QueryRule;
/** Counts rules in the tree (for "3 conditions"). */
export declare function countRules(node: QueryNode): number;
/** Depth of the deepest group, the root being 1 (for a max-depth limit). */
export declare function depthOf(node: QueryNode): number;
/** A record's raw value for a field; the builder never guesses property paths. */
export type FieldReader<R> = (record: R, fieldId: string) => unknown;
/** Is the rule complete enough to apply? An incomplete rule (empty value) is skipped, not treated as false. */
export declare function isRuleComplete(rule: QueryRule): boolean;
/**
 * Does `record` pass the tree? Incomplete rules and empty groups are skipped
 * (an empty AND passes everything), so a half-built query never empties the list.
 */
export declare function evaluateQuery<R>(node: QueryNode, record: R, fields: readonly QueryField[], read: FieldReader<R>): boolean;
/** Rules in the tree that would actually apply (complete, known field). */
export declare function countActive(node: QueryNode, fields: readonly QueryField[]): number;
/** A one-line, human-readable form ("Status is any of Open, Blocked AND (Points > 3 OR …)"). */
export declare function describeQuery(node: QueryNode, fields: readonly QueryField[]): string;
/** The serialised form: the tree minus ids, so saved queries diff cleanly. */
export type QueryJson = {
  readonly field: string;
  readonly operator: Operator;
  readonly value?: RuleValue;
} | {
  readonly combinator: Combinator;
  readonly not?: boolean;
  readonly rules: readonly QueryJson[];
};
/** Serialises a tree to `QueryJson`, dropping ids (and values of operators that take none). */
export declare function toJson(node: QueryNode): QueryJson;
/** What `parseQuery` returns: the parsed tree, or every problem found in the input. */
export type ParseResult = {
  readonly ok: true;
  readonly query: QueryGroup;
} | {
  readonly ok: false;
  readonly errors: readonly string[];
};
/**
 * Parses untrusted JSON (a string or an already-parsed value) into a tree,
 * checking fields and operators against `fields`. Collects every error
 * rather than stopping at the first, with a path to each.
 */
export declare function parseQuery(input: unknown, fields: readonly QueryField[]): ParseResult;
//#endregion