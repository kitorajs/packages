//#region src/core/query.ts
/** The value types a field can have; each has its own operator list. */
const FIELD_TYPES = [
	"text",
	"number",
	"date",
	"boolean",
	"select"
];
/** Every operator. Which apply depends on the field type (`OPERATORS_BY_TYPE`). */
const OPERATORS = [
	"eq",
	"neq",
	"contains",
	"notContains",
	"startsWith",
	"endsWith",
	"gt",
	"gte",
	"lt",
	"lte",
	"between",
	"before",
	"after",
	"on",
	"in",
	"notIn",
	"isTrue",
	"isFalse",
	"isEmpty",
	"isNotEmpty"
];
/** Each operator's label in the builder and how many value inputs it takes. */
const OPERATOR_META = {
	eq: {
		label: "is",
		arity: "one"
	},
	neq: {
		label: "is not",
		arity: "one"
	},
	contains: {
		label: "contains",
		arity: "one"
	},
	notContains: {
		label: "does not contain",
		arity: "one"
	},
	startsWith: {
		label: "starts with",
		arity: "one"
	},
	endsWith: {
		label: "ends with",
		arity: "one"
	},
	gt: {
		label: ">",
		arity: "one"
	},
	gte: {
		label: "≥",
		arity: "one"
	},
	lt: {
		label: "<",
		arity: "one"
	},
	lte: {
		label: "≤",
		arity: "one"
	},
	between: {
		label: "between",
		arity: "two"
	},
	before: {
		label: "before",
		arity: "one"
	},
	after: {
		label: "after",
		arity: "one"
	},
	on: {
		label: "on",
		arity: "one"
	},
	in: {
		label: "is any of",
		arity: "many"
	},
	notIn: {
		label: "is none of",
		arity: "many"
	},
	isTrue: {
		label: "is true",
		arity: "none"
	},
	isFalse: {
		label: "is false",
		arity: "none"
	},
	isEmpty: {
		label: "is empty",
		arity: "none"
	},
	isNotEmpty: {
		label: "is not empty",
		arity: "none"
	}
};
/** Operators per field type, the first being the default for a new rule. */
const OPERATORS_BY_TYPE = {
	text: [
		"contains",
		"notContains",
		"eq",
		"neq",
		"startsWith",
		"endsWith",
		"isEmpty",
		"isNotEmpty"
	],
	number: [
		"eq",
		"neq",
		"gt",
		"gte",
		"lt",
		"lte",
		"between",
		"isEmpty",
		"isNotEmpty"
	],
	date: [
		"on",
		"before",
		"after",
		"between",
		"isEmpty",
		"isNotEmpty"
	],
	boolean: ["isTrue", "isFalse"],
	select: [
		"in",
		"notIn",
		"eq",
		"neq",
		"isEmpty",
		"isNotEmpty"
	]
};
/** How a group joins its children: all must match (`and`) or any (`or`). */
const COMBINATORS = ["and", "or"];
let idCounter = 0;
/** A process-unique node id. Hosts that persist trees may pass their own ids instead. */
function nodeId(prefix = "q") {
	idCounter += 1;
	return `${prefix}${idCounter.toString(36)}`;
}
/** The empty value an operator starts with. */
function emptyValue(operator) {
	const arity = OPERATOR_META[operator].arity;
	if (arity === "none") return null;
	if (arity === "two") return ["", ""];
	if (arity === "many") return [];
	return "";
}
/** A new rule on `field`, with the field type's first operator and its empty value. */
function createRule(field, id = nodeId("r")) {
	const operator = OPERATORS_BY_TYPE[field.type][0] ?? "eq";
	return {
		kind: "rule",
		id,
		field: field.id,
		operator,
		value: emptyValue(operator)
	};
}
/** A new group, by default an empty, non-negated AND group. */
function createGroup(children = [], combinator = "and", id = nodeId("g")) {
	return {
		kind: "group",
		id,
		combinator,
		not: false,
		children
	};
}
/**
* The value a rule keeps when its operator changes from `from` to `to`. Same
* arity keeps it ("contains" → "eq" keeps the text); one ↔ many carries the
* single value across; anything else starts empty ("eq" → "between").
*/
function carryValue(value, from, to) {
	const before = OPERATOR_META[from].arity;
	const after = OPERATOR_META[to].arity;
	if (before === after) return value;
	if (before === "one" && after === "many" && typeof value === "string" && value !== "") return [value];
	if (before === "many" && after === "one" && Array.isArray(value) && value.length === 1) return value[0] ?? "";
	return emptyValue(to);
}
/** Applies `edit` to the node with `id`; returns the same root object when the id is absent. */
function updateNode(root, id, edit) {
	if (root.id === id) {
		const next = edit(root);
		return next.kind === "group" ? next : root;
	}
	let changed = false;
	const children = root.children.map((child) => {
		if (child.id === id) {
			changed = true;
			return edit(child);
		}
		if (child.kind === "group") {
			const next = updateNode(child, id, edit);
			if (next !== child) changed = true;
			return next;
		}
		return child;
	});
	return changed ? {
		...root,
		children
	} : root;
}
/** Appends `node` to the group `groupId`. */
function addChild(root, groupId, node) {
	return updateNode(root, groupId, (group) => group.kind === "group" ? {
		...group,
		children: [...group.children, node]
	} : group);
}
/** Removes the node `id` anywhere below the root (the root itself stays). */
function removeNode(root, id) {
	let changed = false;
	const children = [];
	for (const child of root.children) {
		if (child.id === id) {
			changed = true;
			continue;
		}
		const next = child.kind === "group" ? removeNode(child, id) : child;
		if (next !== child) changed = true;
		children.push(next);
	}
	return changed ? {
		...root,
		children
	} : root;
}
/** Changes a rule's field, resetting operator and value when the type differs. */
function setRuleField(rule, field, previous) {
	if (previous && previous.type === field.type) return {
		...rule,
		field: field.id
	};
	const operator = OPERATORS_BY_TYPE[field.type][0] ?? "eq";
	return {
		...rule,
		field: field.id,
		operator,
		value: emptyValue(operator)
	};
}
/** Changes a rule's operator, keeping the value when it still fits. */
function setRuleOperator(rule, operator) {
	return {
		...rule,
		operator,
		value: carryValue(rule.value, rule.operator, operator)
	};
}
/** Counts rules in the tree (for "3 conditions"). */
function countRules(node) {
	return node.kind === "rule" ? 1 : node.children.reduce((sum, child) => sum + countRules(child), 0);
}
/** Depth of the deepest group, the root being 1 (for a max-depth limit). */
function depthOf(node) {
	return node.kind === "rule" ? 0 : 1 + Math.max(0, ...node.children.map(depthOf));
}
function isBlank(raw) {
	return raw === null || raw === void 0 || raw === "" || Array.isArray(raw) && raw.length === 0;
}
function asText(raw) {
	if (raw === null || raw === void 0) return "";
	if (raw instanceof Date) return raw.toISOString();
	return String(raw).toLowerCase();
}
function asNumber(raw) {
	return typeof raw === "number" ? raw : Number(raw);
}
/** Day key `YYYY-MM-DD` of a date-ish value, or "" when it does not parse. */
function asDay(raw) {
	if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? "" : raw.toISOString().slice(0, 10);
	if (typeof raw === "string" && /^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
	if (typeof raw === "number") return new Date(raw).toISOString().slice(0, 10);
	return "";
}
function rawList(raw) {
	return Array.isArray(raw) ? raw.map((v) => String(v)) : isBlank(raw) ? [] : [String(raw)];
}
/** Is the rule complete enough to apply? An incomplete rule (empty value) is skipped, not treated as false. */
function isRuleComplete(rule) {
	const arity = OPERATOR_META[rule.operator].arity;
	if (arity === "none") return true;
	if (arity === "one") return typeof rule.value === "string" && rule.value.trim() !== "";
	if (arity === "two") return Array.isArray(rule.value) && rule.value.length === 2 && rule.value.every((v) => v.trim() !== "");
	return Array.isArray(rule.value) && rule.value.length > 0;
}
function evaluateRule(rule, raw, type) {
	const value = rule.value;
	const one = typeof value === "string" ? value : "";
	const pair = Array.isArray(value) && value.length === 2 ? value : ["", ""];
	const list = Array.isArray(value) ? value : [];
	switch (rule.operator) {
		case "isEmpty": return isBlank(raw);
		case "isNotEmpty": return !isBlank(raw);
		case "isTrue": return raw === true || raw === "true";
		case "isFalse": return !(raw === true || raw === "true");
		case "in": return rawList(raw).some((v) => list.includes(v));
		case "notIn": return !rawList(raw).some((v) => list.includes(v));
		case "contains": return asText(raw).includes(one.toLowerCase());
		case "notContains": return !asText(raw).includes(one.toLowerCase());
		case "startsWith": return asText(raw).startsWith(one.toLowerCase());
		case "endsWith": return asText(raw).endsWith(one.toLowerCase());
		case "before": return asDay(raw) !== "" && asDay(raw) < one;
		case "after": return asDay(raw) !== "" && asDay(raw) > one;
		case "on": return asDay(raw) === one;
		case "gt": return asNumber(raw) > Number(one);
		case "gte": return asNumber(raw) >= Number(one);
		case "lt": return asNumber(raw) < Number(one);
		case "lte": return asNumber(raw) <= Number(one);
		case "between": {
			const [from = "", to = ""] = pair;
			if (type === "date") return asDay(raw) !== "" && asDay(raw) >= from && asDay(raw) <= to;
			const n = asNumber(raw);
			return n >= Number(from) && n <= Number(to);
		}
		case "eq":
			if (type === "number") return asNumber(raw) === Number(one);
			if (type === "select") return rawList(raw).includes(one);
			return asText(raw) === one.toLowerCase();
		case "neq":
			if (type === "number") return asNumber(raw) !== Number(one);
			if (type === "select") return !rawList(raw).includes(one);
			return asText(raw) !== one.toLowerCase();
	}
}
/**
* Does `record` pass the tree? Incomplete rules and empty groups are skipped
* (an empty AND passes everything), so a half-built query never empties the list.
*/
function evaluateQuery(node, record, fields, read) {
	if (node.kind === "rule") {
		const field = fields.find((f) => f.id === node.field);
		if (!field || !isRuleComplete(node)) return true;
		return evaluateRule(node, read(record, field.id), field.type);
	}
	const active = node.children.filter((child) => child.kind === "group" ? countActive(child, fields) > 0 : isRuleComplete(child) && fields.some((f) => f.id === child.field));
	if (active.length === 0) return true;
	const result = node.combinator === "and" ? active.every((child) => evaluateQuery(child, record, fields, read)) : active.some((child) => evaluateQuery(child, record, fields, read));
	return node.not ? !result : result;
}
/** Rules in the tree that would actually apply (complete, known field). */
function countActive(node, fields) {
	if (node.kind === "rule") return isRuleComplete(node) && fields.some((f) => f.id === node.field) ? 1 : 0;
	return node.children.reduce((sum, child) => sum + countActive(child, fields), 0);
}
/** A one-line, human-readable form ("Status is any of Open, Blocked AND (Points > 3 OR …)"). */
function describeQuery(node, fields) {
	if (node.kind === "rule") {
		const field = fields.find((f) => f.id === node.field);
		const label = field?.label ?? node.field;
		const optionLabel = (v) => field?.options?.find((o) => o.value === v)?.label ?? v;
		const meta = OPERATOR_META[node.operator];
		const value = node.value;
		const shown = meta.arity === "none" ? "" : meta.arity === "two" && Array.isArray(value) ? ` ${value[0] ?? ""} and ${value[1] ?? ""}` : Array.isArray(value) ? ` ${value.map(optionLabel).join(", ")}` : ` ${typeof value === "string" ? optionLabel(value) : ""}`;
		return `${label} ${meta.label}${shown}`;
	}
	const joined = node.children.filter((child) => countActive(child, fields) > 0).map((child) => child.kind === "group" ? `(${describeQuery(child, fields)})` : describeQuery(child, fields)).join(` ${node.combinator.toUpperCase()} `);
	return node.not ? `NOT (${joined})` : joined;
}
/** Serialises a tree to `QueryJson`, dropping ids (and values of operators that take none). */
function toJson(node) {
	if (node.kind === "rule") return OPERATOR_META[node.operator].arity === "none" ? {
		field: node.field,
		operator: node.operator
	} : {
		field: node.field,
		operator: node.operator,
		value: node.value
	};
	return node.not ? {
		combinator: node.combinator,
		not: true,
		rules: node.children.map(toJson)
	} : {
		combinator: node.combinator,
		rules: node.children.map(toJson)
	};
}
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isOperator(value) {
	return typeof value === "string" && OPERATORS.some((op) => op === value);
}
function isCombinator(value) {
	return value === "and" || value === "or";
}
function parseValue(raw, operator, path, errors) {
	const arity = OPERATOR_META[operator].arity;
	if (arity === "none") return null;
	if (arity === "one") {
		if (typeof raw === "string") return raw;
		if (typeof raw === "number" || typeof raw === "boolean") return String(raw);
		errors.push(`${path}.value: expected a single value for "${operator}"`);
		return "";
	}
	if (!Array.isArray(raw) || arity === "two" && raw.length !== 2) {
		errors.push(`${path}.value: expected ${arity === "two" ? "a [from, to] pair" : "a list"} for "${operator}"`);
		return emptyValue(operator);
	}
	const strings = raw.map((v) => String(v));
	return arity === "two" ? [strings[0] ?? "", strings[1] ?? ""] : strings;
}
function parseNode(raw, fields, path, errors) {
	if (!isRecord(raw)) {
		errors.push(`${path}: expected an object`);
		return null;
	}
	if ("rules" in raw) {
		const combinator = raw.combinator ?? "and";
		if (!isCombinator(combinator)) errors.push(`${path}.combinator: expected "and" or "or"`);
		if (!Array.isArray(raw.rules)) {
			errors.push(`${path}.rules: expected a list`);
			return null;
		}
		return {
			...createGroup(raw.rules.map((child, i) => parseNode(child, fields, `${path}.rules[${i}]`, errors)).filter((n) => n !== null), isCombinator(combinator) ? combinator : "and"),
			not: raw.not === true
		};
	}
	const field = fields.find((f) => f.id === raw.field);
	if (!field) {
		errors.push(`${path}.field: unknown field ${JSON.stringify(raw.field)}`);
		return null;
	}
	if (!isOperator(raw.operator) || !OPERATORS_BY_TYPE[field.type].includes(raw.operator)) {
		errors.push(`${path}.operator: ${JSON.stringify(raw.operator)} is not an operator for ${field.type} field "${field.id}"`);
		return null;
	}
	return {
		kind: "rule",
		id: nodeId("r"),
		field: field.id,
		operator: raw.operator,
		value: parseValue(raw.value, raw.operator, path, errors)
	};
}
/**
* Parses untrusted JSON (a string or an already-parsed value) into a tree,
* checking fields and operators against `fields`. Collects every error
* rather than stopping at the first, with a path to each.
*/
function parseQuery(input, fields) {
	let raw = input;
	if (typeof input === "string") try {
		raw = JSON.parse(input);
	} catch (error) {
		return {
			ok: false,
			errors: [`not valid JSON: ${error instanceof Error ? error.message : String(error)}`]
		};
	}
	const errors = [];
	if (!isRecord(raw) || !("rules" in raw)) return {
		ok: false,
		errors: ["root: expected a group ({ combinator, rules })"]
	};
	const node = parseNode(raw, fields, "root", errors);
	if (errors.length > 0 || !node || node.kind !== "group") return {
		ok: false,
		errors: errors.length ? errors : ["root: expected a group"]
	};
	return {
		ok: true,
		query: node
	};
}
//#endregion
export { COMBINATORS, FIELD_TYPES, OPERATORS, OPERATORS_BY_TYPE, OPERATOR_META, addChild, carryValue, countActive, countRules, createGroup, createRule, depthOf, describeQuery, emptyValue, evaluateQuery, isRuleComplete, nodeId, parseQuery, removeNode, setRuleField, setRuleOperator, toJson, updateNode };
