"use client";
import { checkPolicy, passwordAcceptable } from "../core/password.js";
import { usePasswordConfig } from "./context.js";
import { useEffect, useMemo, useState } from "react";
//#region src/react/use-password.ts
/** Checks a password as it is typed against the policy and the strength estimator; with an async estimator the last answer wins. */
function usePasswordStrength(password, options = {}) {
	const { policy, strength: estimator } = usePasswordConfig(options.policy, options.estimator);
	const inputsKey = (options.userInputs ?? []).join("\0");
	const context = useMemo(() => ({ userInputs: inputsKey ? inputsKey.split("\0") : [] }), [inputsKey]);
	const [strength, setStrength] = useState(null);
	useEffect(() => {
		let live = true;
		const out = estimator(password, context);
		if (out instanceof Promise) out.then((r) => live && setStrength(r));
		else setStrength(out);
		return () => {
			live = false;
		};
	}, [
		password,
		estimator,
		context
	]);
	const rules = useMemo(() => checkPolicy(password, policy, context), [
		password,
		policy,
		context
	]);
	return {
		strength,
		rules,
		acceptable: passwordAcceptable(rules, strength, policy),
		policy
	};
}
//#endregion
export { usePasswordStrength };
