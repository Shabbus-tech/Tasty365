/**
 * Recipes whose method steps don't yet name some of their ingredients. Empty: every recipe's steps
 * now say exactly what goes in. The content test fails if this list grows — write new steps that
 * name every ingredient instead of adding to it.
 */
export const STEP_GAPS: Readonly<Record<string, readonly string[]>> = {};
