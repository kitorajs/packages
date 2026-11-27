//#region src/core/model/registry.ts
function build(t) {
	const withEntry = (table, name, def) => {
		const next = new Map(t[table]);
		next.set(name, def);
		return build({
			...t,
			[table]: next
		});
	};
	return {
		operator: (name, def) => withEntry("operators", name, def),
		validator: (name, def) => withEntry("validators", name, def),
		effect: (name, def) => withEntry("effects", name, def),
		codec: (name, def) => withEntry("codecs", name, def),
		getOperator: (name) => t.operators.get(name),
		getValidator: (name) => t.validators.get(name),
		getEffect: (name) => t.effects.get(name),
		getCodec: (name) => t.codecs.get(name)
	};
}
/** An empty registry. Every store without an explicit `registry` uses a fresh one. */
function createRegistry() {
	return build({
		operators: /* @__PURE__ */ new Map(),
		validators: /* @__PURE__ */ new Map(),
		effects: /* @__PURE__ */ new Map(),
		codecs: /* @__PURE__ */ new Map()
	});
}
//#endregion
export { createRegistry };
