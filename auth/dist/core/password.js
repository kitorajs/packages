//#region src/core/password.ts
/** The label shown for each strength score. */
const STRENGTH_LABELS = {
	0: "Too weak",
	1: "Weak",
	2: "Fair",
	3: "Strong",
	4: "Very strong"
};
/** A handful of the most common passwords and keyboard walks; the default estimator's whole dictionary. */
const COMMON = [
	"password",
	"123456",
	"12345678",
	"qwerty",
	"letmein",
	"welcome",
	"admin",
	"iloveyou",
	"monkey",
	"dragon",
	"football",
	"baseball",
	"abc123",
	"111111",
	"sunshine",
	"princess",
	"trustno1",
	"passw0rd",
	"asdfgh",
	"zxcvbn",
	"qazwsx"
];
const SEQUENCES = [
	"abcdefghijklmnopqrstuvwxyz",
	"0123456789",
	"qwertyuiopasdfghjklzxcvbnm"
];
/** Guess thresholds (log10) for scores 1–4, as zxcvbn uses. */
const SCORE_THRESHOLDS = [
	3,
	6,
	8,
	10
];
function charsetSize(password) {
	let size = 0;
	if (/[a-z]/.test(password)) size += 26;
	if (/[A-Z]/.test(password)) size += 26;
	if (/[0-9]/.test(password)) size += 10;
	if (/[^A-Za-z0-9]/.test(password)) size += 33;
	return size;
}
/** Shortest run of sequential characters (abc, 321, qwe) that counts as one guessable token. */
const MIN_RUN = 3;
/** log10 guesses for one sequence or repeat token, whatever its length. */
const RUN_LOG10 = 1.5;
function adjacent(a, b) {
	const da = (a.codePointAt(0) ?? 0) - (b.codePointAt(0) ?? 0);
	if (Math.abs(da) === 1 || da === 0) return true;
	return SEQUENCES.some((seq) => {
		const i = seq.indexOf(a);
		return i !== -1 && (seq[i + 1] === b || seq[i - 1] === b);
	});
}
/**
* Splits the password into sequential or repeated runs (abcd, 4321, qwer,
* aaaa) of at least MIN_RUN characters and the rest. Runs are guessed as one
* token each, so they add almost nothing; the rest is brute-forced.
*/
function runs(lower) {
	let runCount = 0;
	let rest = "";
	let i = 0;
	while (i < lower.length) {
		let j = i + 1;
		while (j < lower.length && adjacent(lower[j - 1] ?? "", lower[j] ?? "")) j++;
		if (j - i >= MIN_RUN) runCount++;
		else rest += lower.slice(i, j);
		i = j;
	}
	return {
		runCount,
		rest
	};
}
function scoreOf(log10) {
	const index = SCORE_THRESHOLDS.findIndex((t) => log10 < t);
	const score = index === -1 ? 4 : index;
	return score === 0 || score === 1 || score === 2 || score === 3 ? score : 4;
}
/**
* The default estimator: brute-force entropy, discounted for repeats,
* sequences, common passwords and the user's own inputs. Deliberately cheap;
* swap it for zxcvbn when accuracy matters more than bundle size.
*/
const estimateStrength = (password, context) => {
	if (password === "") return {
		score: 0,
		label: STRENGTH_LABELS[0],
		guessesLog10: 0,
		warning: null,
		suggestions: []
	};
	const lower = password.toLowerCase();
	const suggestions = [];
	let warning = null;
	const personal = (context.userInputs ?? []).flatMap((x) => x.toLowerCase().split(/[^a-z0-9]+/)).filter((w) => w.length >= 3);
	let remaining = lower;
	let tokens = 0;
	const strip = (words) => {
		let hit = false;
		for (const w of words) if (remaining.includes(w)) {
			remaining = remaining.split(w).join("");
			tokens++;
			hit = true;
		}
		return hit;
	};
	const isPersonal = strip(personal);
	const isCommon = strip(COMMON);
	const { runCount, rest } = runs(remaining);
	const unique = new Set(rest).size;
	let log10 = [...rest].length * Math.log10(Math.max(charsetSize(password), 1)) + (runCount + tokens) * RUN_LOG10;
	if (rest.length > 0) log10 *= Math.min(1, unique / Math.max(4, rest.length * .6));
	if (runCount > 0 && rest.length < password.length / 2) warning = "Sequences like abcd, 1234 or qwerty are easy to guess.";
	if (isCommon) warning = "This is close to a very common password.";
	if (isPersonal) warning = "Avoid your name or email in the password.";
	log10 = Math.max(0, log10);
	const score = scoreOf(log10);
	if (score < 3) {
		if (password.length < 12) suggestions.push("Use 12 or more characters.");
		if (charsetSize(password) < 60) suggestions.push("Mix upper and lower case, digits and symbols.");
		suggestions.push("A few unrelated words make a strong, memorable passphrase.");
	}
	return {
		score,
		label: STRENGTH_LABELS[score],
		guessesLog10: Math.round(log10 * 10) / 10,
		warning,
		suggestions
	};
};
/** Building blocks for a policy; compose your own list. */
const passwordRules = {
	minLength: (n) => ({
		id: `min-${n}`,
		label: `At least ${n} characters`,
		test: (p) => [...p].length >= n
	}),
	maxLength: (n) => ({
		id: `max-${n}`,
		label: `At most ${n} characters`,
		test: (p) => [...p].length <= n
	}),
	upperAndLower: () => ({
		id: "case",
		label: "Upper and lower case letters",
		test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p)
	}),
	digit: () => ({
		id: "digit",
		label: "A number",
		test: (p) => /[0-9]/.test(p)
	}),
	symbol: () => ({
		id: "symbol",
		label: "A symbol",
		test: (p) => /[^A-Za-z0-9\s]/.test(p)
	}),
	notPersonal: () => ({
		id: "personal",
		label: "Not your name or email",
		test: (p, ctx) => {
			const lower = p.toLowerCase();
			return !(ctx.userInputs ?? []).flatMap((s) => s.toLowerCase().split(/[^a-z0-9]+/)).some((w) => w.length >= 3 && lower.includes(w));
		}
	})
};
/** The policy the presets use when none is given (NIST 800-63B leaning: length over classes). */
const DEFAULT_PASSWORD_POLICY = {
	rules: [
		passwordRules.minLength(10),
		passwordRules.upperAndLower(),
		passwordRules.digit(),
		passwordRules.notPersonal()
	],
	minScore: 2
};
/** Every rule's outcome, in order. */
function checkPolicy(password, policy, context = {}) {
	return policy.rules.map((r) => ({
		id: r.id,
		label: r.label,
		passed: r.test(password, context)
	}));
}
/** Whether the password may be submitted: every rule passes and the score is high enough. */
function passwordAcceptable(results, strength, policy) {
	return results.every((r) => r.passed) && (strength === null || strength.score >= (policy.minScore ?? 2));
}
//#endregion
export { DEFAULT_PASSWORD_POLICY, STRENGTH_LABELS, checkPolicy, estimateStrength, passwordAcceptable, passwordRules };
