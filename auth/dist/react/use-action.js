"use client";
import { errorMessage } from "../core/errors.js";
import { useAuthKit } from "./context.js";
import { useCallback, useEffect, useRef, useState } from "react";
//#region src/react/use-action.ts
/** Wraps an adapter call with pending, error and value state; ignores a second run while one is pending and catches thrown errors as `network`. */
function useAuthAction(fn) {
	const { messages } = useAuthKit();
	const [state, setState] = useState({
		pending: false,
		error: null,
		value: void 0
	});
	const busy = useRef(false);
	const alive = useRef(true);
	const fnRef = useRef(fn);
	useEffect(() => {
		fnRef.current = fn;
	}, [fn]);
	useEffect(() => {
		alive.current = true;
		return () => {
			alive.current = false;
		};
	}, []);
	const run = useCallback(async (input) => {
		if (busy.current) return null;
		busy.current = true;
		setState((s) => ({
			...s,
			pending: true,
			error: null
		}));
		let result;
		try {
			result = await fnRef.current(input);
		} catch (cause) {
			result = {
				ok: false,
				error: {
					code: "network",
					message: cause instanceof Error && cause.message ? cause.message : void 0
				}
			};
		}
		busy.current = false;
		if (alive.current) setState(result.ok ? {
			pending: false,
			error: null,
			value: result.value
		} : {
			pending: false,
			error: result.error,
			value: void 0
		});
		return result;
	}, []);
	const reset = useCallback(() => setState({
		pending: false,
		error: null,
		value: void 0
	}), []);
	const setError = useCallback((error) => setState((s) => ({
		...s,
		error
	})), []);
	return {
		...state,
		message: state.error ? errorMessage(state.error, messages) : null,
		run,
		reset,
		setError
	};
}
//#endregion
export { useAuthAction };
