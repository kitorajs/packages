//#region src/fields/field-options.ts
/** Keep only defined entries; `undefined` when nothing is left (so absent props stay absent in the model). */
function definedProps(p) {
	if (!p) return void 0;
	const out = {};
	for (const [k, v] of Object.entries(p)) if (v !== void 0) out[k] = v;
	return Object.keys(out).length ? out : void 0;
}
/**
* Native length/pattern constraints as model rules: the same limits the
* `maxLength`/`minLength`/`pattern` attributes give the browser are enforced by
* the core, so a server evaluating the definition agrees with the client.
*/
function constraintRules(props) {
	const out = [];
	if (props.minLength !== void 0) out.push({
		rule: "minLength",
		value: props.minLength
	});
	if (props.maxLength !== void 0) out.push({
		rule: "maxLength",
		value: props.maxLength
	});
	if (props.pattern !== void 0) out.push({
		rule: "pattern",
		value: `^(?:${props.pattern})$`
	});
	return out;
}
/** `rules` plus the constraint rules; `undefined` when there are none (absent stays absent in the model). */
function allRules(props) {
	const extra = constraintRules(props);
	if (extra.length === 0) return props.rules;
	return [...props.rules ?? [], ...extra];
}
/**
* The options every catalog field forwards to `useField`: registration meta
* (required / sensitive / emptyPolicy — one helper so no field can silently drop
* one, which the audit found Textarea doing) plus the field's node in the
* form's model: its widget `type`, label, rules and state rules.
*/
function fieldOptions(props, type, extras) {
	return {
		type,
		confirm: props.confirm,
		view: props.view,
		required: props.required,
		requiredMessage: props.requiredMessage,
		sensitive: props.sensitive,
		emptyPolicy: props.emptyPolicy,
		label: props.label,
		description: props.description,
		help: props.help,
		placeholder: props.placeholder,
		default: props.default,
		rules: allRules(props),
		warn: props.warn,
		visibleIf: props.visibleIf,
		disabledIf: props.disabledIf,
		readOnlyIf: props.readOnlyIf,
		whenHidden: props.whenHidden,
		local: props.local,
		inherit: props.inherit,
		whenDisabled: props.whenDisabled,
		span: props.span,
		options: extras?.options,
		props: definedProps(extras?.props)
	};
}
/** The native attributes every text-like control receives from {@link BaseFieldProps}; `fallbackAutoComplete` is the field's default token. */
function nativeAttrs(p, fallbackAutoComplete) {
	return {
		autoComplete: p.autoComplete ?? fallbackAutoComplete,
		maxLength: p.maxLength,
		minLength: p.minLength,
		pattern: p.pattern,
		autoFocus: p.autoFocus
	};
}
//#endregion
export { fieldOptions, nativeAttrs };
