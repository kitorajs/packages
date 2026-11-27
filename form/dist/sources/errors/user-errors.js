import { graphQLResponseOf, isErrorRecord, joinFieldSegments, nonEmptyString } from "../../core/map-errors.js";
//#region src/sources/errors/user-errors.ts
/**
* Leading segments of a `userErrors[].field` that name the mutation's input
* argument, not a form field (e.g. `["input", "title"]`). Dropped before
* the path map sees the name.
*/
const INPUT_ARG_SEGMENTS = ["input"];
/** A field named as a string or a segment list, input-argument prefix dropped. */
function userErrorFieldName(x) {
	if (Array.isArray(x)) return joinFieldSegments(x, INPUT_ARG_SEGMENTS);
	return nonEmptyString(x);
}
/** Every `userErrors` array in a GraphQL `data` payload (one level of mutation roots, or the payload itself). */
function userErrorLists(data) {
	if (!isErrorRecord(data)) return [];
	if (Array.isArray(data.userErrors)) return [data.userErrors];
	return Object.values(data).flatMap((v) => isErrorRecord(v) && Array.isArray(v.userErrors) ? [v.userErrors] : []);
}
/**
* Mutation payload `userErrors: [{ field: string[] | null, message, code }]`.
* Accepts the response, its `data`, a mutation payload, or a client error
* carrying the response. An empty list is a recognised success (`[]`), not
* "unknown shape".
*/
const userErrorsSource = (input) => {
	const res = graphQLResponseOf(input);
	const lists = userErrorLists(res ? res.data : input);
	if (!lists.length) return void 0;
	return lists.flat().filter(isErrorRecord).map((e) => ({
		message: nonEmptyString(e.message) ?? "",
		field: userErrorFieldName(e.field),
		code: nonEmptyString(e.code)
	}));
};
//#endregion
export { INPUT_ARG_SEGMENTS, userErrorFieldName, userErrorsSource };
