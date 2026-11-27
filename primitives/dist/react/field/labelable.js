"use client";
import { describedByIds } from "../../core/field.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { mergeProps } from "../mergeProps.js";
import { useStableCallback } from "../useStableCallback.js";
import { NOOP } from "./context.js";
import { useId as useId$1 } from "../useId.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/field/labelable.tsx
const LabelableContext = /* @__PURE__ */ React.createContext({
	controlId: void 0,
	registerControlId: NOOP,
	labelId: void 0,
	setLabelId: NOOP,
	messageIds: [],
	setMessageIds: NOOP,
	groupControl: false,
	setGroupControl: NOOP,
	getDescriptionProps: (externalProps = {}) => externalProps
});
if (process.env.NODE_ENV !== "production") LabelableContext.displayName = "LabelableContext";
/** The enclosing Field's label and description wiring (inert defaults outside a Field). */
function useLabelableContext() {
	return React.useContext(LabelableContext);
}
/** Provides the label, control and description ids to the controls and parts below. */
function LabelableProvider(props) {
	const defaultId = useId$1();
	const initialControlId = props.controlId === void 0 ? defaultId : props.controlId;
	const [controlId, setControlIdState] = React.useState(initialControlId);
	const [labelId, setLabelId] = React.useState(props.labelId);
	const [messageIds, setMessageIds] = React.useState([]);
	const [groupControl, setGroupControl] = React.useState(false);
	const registrationsRef = React.useRef(null);
	if (registrationsRef.current === null) registrationsRef.current = /* @__PURE__ */ new Map();
	const { messageIds: parentMessageIds } = useLabelableContext();
	const registerControlId = useStableCallback((source, nextId) => {
		const registrations = registrationsRef.current;
		if (nextId === void 0) {
			registrations.delete(source);
			return;
		}
		registrations.set(source, nextId);
		setControlIdState((previous) => {
			if (registrations.size === 0) return void 0;
			let nextControlId;
			for (const id of registrations.values()) {
				if (previous !== void 0 && id === previous) return previous;
				if (nextControlId === void 0) nextControlId = id;
			}
			return nextControlId;
		});
	});
	const getDescriptionProps = React.useCallback((externalProps = {}) => mergeProps({ "aria-describedby": describedByIds(parentMessageIds, messageIds) }, externalProps), [parentMessageIds, messageIds]);
	const value = React.useMemo(() => ({
		controlId,
		registerControlId,
		labelId,
		setLabelId,
		messageIds,
		setMessageIds,
		groupControl,
		setGroupControl,
		getDescriptionProps
	}), [
		controlId,
		registerControlId,
		labelId,
		messageIds,
		groupControl,
		getDescriptionProps
	]);
	return /* @__PURE__ */ jsx(LabelableContext.Provider, {
		value,
		children: props.children
	});
}
/** Register the control's id with the enclosing provider and return the id to put on it. */
function useLabelableId(params = {}) {
	const { id, implicit = false, controlRef } = params;
	const { controlId, registerControlId } = useLabelableContext();
	const defaultId = useId$1(id);
	const controlIdForEffect = implicit ? controlId : void 0;
	const sourceRef = React.useRef(null);
	if (sourceRef.current === null) sourceRef.current = Symbol("labelable-control");
	const hasRegisteredRef = React.useRef(false);
	const hadExplicitIdRef = React.useRef(id != null);
	const unregister = useStableCallback(() => {
		if (!hasRegisteredRef.current || registerControlId === NOOP) return;
		hasRegisteredRef.current = false;
		registerControlId(sourceRef.current, void 0);
	});
	useIsoLayoutEffect(() => {
		if (registerControlId === NOOP) return void 0;
		let nextId;
		if (implicit) {
			const element = controlRef?.current;
			if (element instanceof Element && element.closest("label") != null) nextId = id ?? null;
			else nextId = controlIdForEffect ?? defaultId;
		} else if (id != null) {
			hadExplicitIdRef.current = true;
			nextId = id;
		} else if (hadExplicitIdRef.current) nextId = defaultId;
		else {
			unregister();
			return;
		}
		if (nextId === void 0) {
			unregister();
			return;
		}
		hasRegisteredRef.current = true;
		registerControlId(sourceRef.current, nextId);
	}, [
		id,
		controlRef,
		controlIdForEffect,
		registerControlId,
		implicit,
		defaultId,
		unregister
	]);
	React.useEffect(() => unregister, [unregister]);
	return controlId ?? defaultId;
}
/** Registers the label's id with `setLabelId` while the label is mounted; returns the id (the caller's, else a generated one). */
function useRegisteredLabelId(idProp, setLabelId) {
	const id = useId$1(idProp);
	useIsoLayoutEffect(() => {
		setLabelId(id);
		return () => setLabelId(void 0);
	}, [id, setLabelId]);
	return id;
}
/** Focus an element and ask for the focus ring (`focusVisible`, where the browser knows the option). */
function focusElementWithVisible(element) {
	element.focus({ focusVisible: true });
}
/** The props of a label: its registered id, `htmlFor` (native), and a press that focuses the control (not native). */
function useLabel(params = {}) {
	const { id: idProp, fallbackControlId, native = false, setLabelId: setLabelIdProp, focusControl: focusControlProp, focusGroup } = params;
	const { controlId: contextControlId, setLabelId: setContextLabelId, groupControl } = useLabelableContext();
	const id = useRegisteredLabelId(idProp, useStableCallback((nextLabelId) => {
		setContextLabelId(nextLabelId);
		setLabelIdProp?.(nextLabelId);
	}));
	const resolvedControlId = contextControlId ?? fallbackControlId;
	function focusControl(event) {
		if (focusControlProp) {
			focusControlProp(event, resolvedControlId);
			return;
		}
		if (!resolvedControlId) return;
		const controlElement = event.currentTarget.ownerDocument.getElementById(resolvedControlId);
		if (controlElement instanceof HTMLElement) focusElementWithVisible(controlElement);
	}
	function handleInteraction(event) {
		if ((event.target instanceof Element ? event.target : null)?.closest("button,input,select,textarea")) return;
		if (!event.defaultPrevented && event.detail > 1) event.preventDefault();
		if (native) return;
		focusControl(event);
	}
	function pressGroup(event) {
		if ((event.target instanceof Element ? event.target : null)?.closest("button,input,select,textarea,[role=radio],[role=checkbox]")) return;
		focusGroup?.();
	}
	return native ? {
		id,
		htmlFor: groupControl ? void 0 : resolvedControlId ?? void 0,
		onMouseDown: handleInteraction,
		...groupControl ? { onClick: pressGroup } : {}
	} : {
		id,
		onClick: handleInteraction,
		onPointerDown(event) {
			event.preventDefault();
		}
	};
}
//#endregion
export { LabelableContext, LabelableProvider, focusElementWithVisible, useLabel, useLabelableContext, useLabelableId, useRegisteredLabelId };
