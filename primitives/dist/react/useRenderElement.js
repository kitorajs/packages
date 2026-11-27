"use client";
import { mergeClassNames, mergeObjects, mergeProps, mergePropsN } from "./mergeProps.js";
import { useMergedRefsN } from "./useMergedRefs.js";
import * as React from "react";
//#region src/react/useRenderElement.ts
const NO_REFS = [];
const EMPTY_OBJECT = /* @__PURE__ */ Object.freeze({});
/**
* A part's props without the three `useRenderElement` reads itself (`render`, `className`, `style`): what is
* left is spread on the element.
*/
function omitRenderProps(props) {
	const { render: _render, className: _className, style: _style, ...rest } = props;
	return rest;
}
function useRenderElement(element, componentProps, params = {}) {
	const { className: classNameProp, style: styleProp, render: renderProp } = componentProps;
	const { ref, props, stateAttributesMapping, enabled = true } = params;
	const state = params.state ?? EMPTY_OBJECT;
	const className = enabled ? resolveClassName(classNameProp, state) : void 0;
	const style = enabled ? resolveStyle(styleProp, state) : void 0;
	const stateProps = enabled ? getStateAttributesProps(state, stateAttributesMapping) : EMPTY_OBJECT;
	const resolvedProps = enabled && props ? resolveRenderFunctionProps(props) : void 0;
	const outProps = enabled ? mergeObjects(stateProps, resolvedProps) ?? {} : EMPTY_OBJECT;
	const mergedRef = useMergedRefsN(enabled ? [
		outProps.ref,
		getReactElementRef(renderProp),
		...Array.isArray(ref) ? ref : [ref]
	] : NO_REFS);
	if (!enabled) return null;
	outProps.ref = mergedRef;
	if (className !== void 0) outProps.className = mergeClassNames(outProps.className, className);
	if (style !== void 0) outProps.style = mergeObjects(outProps.style, style);
	return evaluateRenderProp(element, renderProp, outProps, state);
}
/** State to data attributes: `true` is `data-key=""`, another truthy value is `data-key="value"`, falsy writes nothing. */
function getStateAttributesProps(state, customMapping) {
	const props = {};
	for (const key in state) {
		const value = state[key];
		if (customMapping && Object.prototype.hasOwnProperty.call(customMapping, key)) {
			const customProps = customMapping[key]?.(value);
			if (customProps != null) Object.assign(props, customProps);
			continue;
		}
		if (value === true) props[`data-${key.toLowerCase()}`] = "";
		else if (value) props[`data-${key.toLowerCase()}`] = value.toString();
	}
	return props;
}
/** A string `className` as is; a function is called with the part's state. */
function resolveClassName(className, state) {
	return typeof className === "function" ? className(state) : className;
}
/** A style object as is; a function is called with the part's state. */
function resolveStyle(style, state) {
	return typeof style === "function" ? style(state) : style;
}
function resolveRenderFunctionProps(props) {
	if (Array.isArray(props)) return mergePropsN(props);
	return mergeProps(void 0, props);
}
/** The `ref` of an element (`props.ref` from React 19, `element.ref` before), or `null`. */
function getReactElementRef(element) {
	if (!React.isValidElement(element)) return null;
	const propsWithRef = element.props;
	return (Number.parseInt(React.version, 10) >= 19 ? propsWithRef?.ref : element.ref) ?? null;
}
const REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy");
const COMPONENT_IDENTIFIER_PATTERN = /^[A-Z][A-Za-z0-9$]*$/;
const LOWERCASE_CHARACTER_PATTERN = /[a-z]/;
function evaluateRenderProp(element, render, props, state) {
	if (render) {
		if (typeof render === "function") {
			if (process.env.NODE_ENV !== "production") warnIfRenderPropLooksLikeComponent(render);
			return render(props, state);
		}
		const mergedProps = mergeProps(props, render.props);
		mergedProps.ref = props.ref;
		let newElement = render;
		if (newElement?.$$typeof === REACT_LAZY_TYPE) newElement = React.Children.toArray(render)[0];
		if (!React.isValidElement(newElement)) throw new Error(["kitora: The `render` prop was provided an invalid React element as `React.isValidElement(render)` is `false`.", "A valid React element must be provided to the `render` prop because it is cloned with props to replace the default element."].join("\n"));
		return React.cloneElement(newElement, mergedProps);
	}
	return renderTag(element, props);
}
const warned = /* @__PURE__ */ new Set();
function warnIfRenderPropLooksLikeComponent(renderFn) {
	const functionName = renderFn.name;
	if (functionName.length === 0) return;
	if (!COMPONENT_IDENTIFIER_PATTERN.test(functionName)) return;
	if (!LOWERCASE_CHARACTER_PATTERN.test(functionName)) return;
	const message = [
		`kitora: The \`render\` prop received a function named \`${functionName}\` that starts with an uppercase letter.`,
		"This usually means a React component was passed directly as `render={Component}`.",
		"It is called as a plain function, which can break the Rules of Hooks during reconciliation.",
		"If this is an intentional render callback, rename it to start with a lowercase letter.",
		"Use `render={<Component />}` or `render={(props) => <Component {...props} />}` instead."
	].join(" ");
	if (!warned.has(message)) {
		warned.add(message);
		console.warn(message);
	}
}
function renderTag(Tag, props) {
	if (Tag === "button") return React.createElement("button", {
		type: "button",
		...props,
		key: props.key
	});
	if (Tag === "img") return React.createElement("img", {
		alt: "",
		...props,
		key: props.key
	});
	return React.createElement(Tag, props);
}
//#endregion
export { getStateAttributesProps, omitRenderProps, useRenderElement };
