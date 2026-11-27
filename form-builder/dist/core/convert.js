import { FORM_DEF_VERSION, fromJSON, toJSON } from "@kitora/form/core";
//#region src/core/convert.ts
/** The engine definition for a document. */
function toFormDef(doc) {
	return {
		version: FORM_DEF_VERSION,
		...doc.extras,
		fields: doc.items.map(toNode)
	};
}
function toNode(item) {
	switch (item.kind) {
		case "field":
		case "raw": return item.node;
		case "section": return {
			...item.node,
			children: item.children.map(toNode)
		};
		case "step": return {
			...item.node,
			children: item.children.map(toNode)
		};
	}
}
/** Wrap a definition's nodes for the canvas; members other than `fields` go to `extras`. */
function fromFormDef(def, newId) {
	const { version: _version, fields, __t: _t, __d: _d, ...extras } = def;
	const extrasOut = extras;
	return {
		items: fields.map((n) => fromNode(n, newId)),
		extras: extrasOut
	};
}
function fromNode(node, newId) {
	switch (node.kind) {
		case "field": return {
			id: newId(),
			kind: "field",
			node
		};
		case "section": {
			const { children, ...rest } = node;
			return {
				id: newId(),
				kind: "section",
				node: rest,
				children: children.map((c) => fromNode(c, newId))
			};
		}
		case "step": {
			const { children, ...rest } = node;
			return {
				id: newId(),
				kind: "step",
				node: rest,
				children: children.map((c) => fromNode(c, newId))
			};
		}
		default: return {
			id: newId(),
			kind: "raw",
			node
		};
	}
}
/** Serialize a document as the engine's JSON definition, pretty-printed. */
function exportJSON(doc) {
	const { def, nonSerializable } = toJSON(toFormDef(doc));
	return {
		json: def,
		text: JSON.stringify(def, null, 2),
		nonSerializable: nonSerializable.map((e) => e.at)
	};
}
/** Parse and validate JSON text as an engine definition, then wrap it. Never throws. */
function importJSON(text, opts, newId) {
	let parsed;
	try {
		parsed = JSON.parse(text);
	} catch (e) {
		return {
			ok: false,
			error: `Not valid JSON: ${e instanceof Error ? e.message : String(e)}`
		};
	}
	try {
		return {
			ok: true,
			doc: fromFormDef(fromJSON(parsed, {
				registry: opts.registry,
				...opts.widgetTypes ? { widgetTypes: opts.widgetTypes } : {},
				...opts.loaders ? { loaders: opts.loaders } : {}
			}), newId)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message.replace(/^form-model: /, "") : String(e)
		};
	}
}
//#endregion
export { exportJSON, fromFormDef, importJSON, toFormDef };
