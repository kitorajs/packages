"use client";
import * as React from "react";
//#region src/react/useMergedRefs.ts
/** A `useRef` initialised once by `init(initArg)` (lazy, unlike `useRef(init())`). */
function useRefWithInit(init, initArg) {
	const ref = React.useRef(UNINITIALIZED);
	if (ref.current === UNINITIALIZED) ref.current = init(initArg);
	return ref;
}
const UNINITIALIZED = {};
function createForkRef() {
	return {
		callback: null,
		cleanup: null,
		refs: []
	};
}
/** Merge up to four refs into one callback ref. */
function useMergedRefs(a, b, c, d) {
	const forkRef = useRefWithInit(createForkRef, void 0).current;
	if (forkRef.refs[0] !== a || forkRef.refs[1] !== b || forkRef.refs[2] !== c || forkRef.refs[3] !== d) update(forkRef, [
		a,
		b,
		c,
		d
	]);
	return forkRef.callback;
}
/** Merge any number of refs into one callback ref. */
function useMergedRefsN(refs) {
	const forkRef = useRefWithInit(createForkRef, void 0).current;
	if (forkRef.refs.length !== refs.length || forkRef.refs.some((ref, index) => ref !== refs[index])) update(forkRef, refs);
	return forkRef.callback;
}
function update(forkRef, refs) {
	forkRef.refs = refs;
	if (refs.every((ref) => ref == null)) {
		forkRef.callback = null;
		return;
	}
	forkRef.callback = (instance) => {
		if (forkRef.cleanup) {
			forkRef.cleanup();
			forkRef.cleanup = null;
		}
		if (instance != null) {
			const cleanupCallbacks = Array(refs.length).fill(null);
			for (let i = 0; i < refs.length; i += 1) {
				const ref = refs[i];
				if (ref == null) continue;
				switch (typeof ref) {
					case "function": {
						const refCleanup = ref(instance);
						if (typeof refCleanup === "function") cleanupCallbacks[i] = refCleanup;
						break;
					}
					case "object": ref.current = instance;
				}
			}
			forkRef.cleanup = () => {
				for (let i = 0; i < refs.length; i += 1) {
					const ref = refs[i];
					if (ref == null) continue;
					switch (typeof ref) {
						case "function": {
							const cleanupCallback = cleanupCallbacks[i];
							if (typeof cleanupCallback === "function") cleanupCallback();
							else ref(null);
							break;
						}
						case "object": ref.current = null;
					}
				}
			};
		}
	};
}
//#endregion
export { useMergedRefs, useMergedRefsN };
