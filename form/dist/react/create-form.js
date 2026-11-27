"use client";
import { useField, useForm } from "./hooks.js";
import { FieldArray } from "./field-array.js";
import { Field, Form, Variant, When } from "./components.js";
//#region src/react/create-form.ts
/** Bind the whole form API to a schema's inferred type `T` (submit payload `TOut`, handler result `TResult`). */
function createForm() {
	return {
		useForm: (config) => useForm(config),
		useField: ((name) => useField(name)),
		Form,
		Field,
		FieldArray,
		When,
		Variant
	};
}
//#endregion
export { createForm };
