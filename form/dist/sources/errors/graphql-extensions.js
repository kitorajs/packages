import { graphQLResponseOf, isErrorRecord, mapErrors, nonEmptyString } from "../../core/map-errors.js";
import { userErrorFieldName, userErrorsSource } from "./user-errors.js";
//#region src/sources/errors/graphql-extensions.ts
/**
* Top-level GraphQL `errors[]`. The field comes from `extensions.field`
* (string or segments), then `extensions.path`; the response `path` names a
* RESPONSE field (`["sharingUpdate"]`), so it is not used — an error without
* an explicit field is form-level. `extensions.code` becomes the code.
*/
const graphQLErrorsSource = (input) => {
	const errors = graphQLResponseOf(input)?.errors;
	if (!Array.isArray(errors) || errors.length === 0) return void 0;
	return errors.filter(isErrorRecord).map((e) => {
		const ext = isErrorRecord(e.extensions) ? e.extensions : {};
		return {
			message: nonEmptyString(e.message) ?? "",
			field: userErrorFieldName(ext.field) ?? userErrorFieldName(ext.path),
			code: nonEmptyString(ext.code)
		};
	});
};
/** Both example GraphQL conventions: resolver errors with `extensions.field` first, then mutation `userErrors`. */
const GRAPHQL_ERROR_SOURCES = [graphQLErrorsSource, userErrorsSource];
/** {@link mapErrors} with {@link GRAPHQL_ERROR_SOURCES} — for a backend that follows those conventions. */
function submitErrorFromGraphQL(input, opts = {}) {
	return mapErrors(input, {
		...opts,
		sources: GRAPHQL_ERROR_SOURCES
	});
}
//#endregion
export { GRAPHQL_ERROR_SOURCES, graphQLErrorsSource, submitErrorFromGraphQL };
