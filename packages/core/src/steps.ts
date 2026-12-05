import { words } from './match';

/**
 * Which ingredient lines each method step uses, worked out from the step text, so every step can
 * show its exact amounts ("150 g Brown rice · 400 ml Water") and nobody has to scroll back up.
 *
 * An ingredient is recognised by its full name, the alternatives in brackets ("Cumin seeds (jeera)"
 * → "jeera"), its aliases and Hindi name, or a key word of its name ("Brown rice" → "rice",
 * "Chicken breast" → "chicken"). Longer names win: "coconut milk" is not also read as "milk".
 */

export interface StepIngredient {
  name: string;
  hindi?: string;
  aliases?: readonly string[];
  optional?: boolean;
}

/** Describing words that never identify an ingredient on their own. */
const ADJECTIVES = new Set([
  'fresh', 'dried', 'dry', 'whole', 'raw', 'ground', 'cooked', 'green', 'red', 'black', 'white', 'brown', 'sweet',
  'plain', 'split', 'boneless', 'skinless', 'small', 'large', 'unsalted', 'unsweetened', 'grated', 'pitted', 'firm',
  'button', 'canned', 'drained', 'prepared', 'cooking', 'whole-wheat', 'wheat', 'boiled', 'hung', 'king', 'fox',
  'finger', 'pearl', 'broken', 'flattened', 'bengal', 'yellow', 'in', 'or', 'and', 'of', 'the', 'a', 'e', 'g',
]);
/** Nouns shared by too many ingredients to identify one ("seeds", "powder", "juice"). */
const GENERIC = new Set(['seed', 'leaf', 'leave', 'powder', 'juice', 'paste', 'flour', 'sauce', 'cheese', 'fillet', 'pulp', 'pod', 'nut', 'fish', 'meat', 'goat', 'gram', 'water']);

const isDescriptive = (ws: readonly string[]) => ws.every((w) => ADJECTIVES.has(w) || GENERIC.has(w));

function termsFor(ing: StepIngredient): { words: string[]; strong: boolean; shared?: boolean }[] {
  const main = ing.name.replace(/\(.*?\)/g, ' ').trim();
  const bracket = [...ing.name.matchAll(/\(([^)]*)\)/g)].flatMap((m) => m[1]!.split(/[,/;]| or /));
  const full = [main, ...bracket, ...(ing.aliases ?? []), ing.hindi ?? '']
    .map((t) => words(t))
    .filter((w, i) => w.length > 0 && (i === 0 || !isDescriptive(w)));
  // Key words of the main name: "Brown rice" → rice, "Chicken breast" → chicken, "Olive oil" → oil.
  const keys = words(main).filter((w) => !ADJECTIVES.has(w) && !GENERIC.has(w) && w.length > 2);
  // Shared nouns ("fish", "flour") count only when a single ingredient in the recipe has them.
  const shared = [...words(main), ...bracket.flatMap((b) => words(b))].filter((w) => GENERIC.has(w) && w !== 'water');
  return [
    ...full.map((w) => ({ words: w, strong: true })),
    ...keys.map((w) => ({ words: [w], strong: false })),
    ...shared.map((w) => ({ words: [w], strong: false, shared: true })),
  ];
}

/** For each step, the indexes of the ingredient lines it mentions (in ingredient-list order). */
export function stepIngredients(steps: readonly { text: string }[], ingredients: readonly StepIngredient[]): number[][] {
  const all = ingredients.flatMap((ing, i) => termsFor(ing).map((t) => ({ ...t, line: i, key: t.words.join(' ') })));
  // A key word that is another ingredient's full name belongs to that one ("onion" → Onion, not Spring onion).
  const strongBy = new Map(all.filter((t) => t.strong).map((t) => [t.key, t.line]));
  const linesWith = (key: string) => new Set(all.filter((t) => t.key === key).map((t) => t.line)).size;
  const terms = all
    .filter((t) => !t.shared || linesWith(t.key) === 1)
    .filter((t, i, list) => (t.strong || !strongBy.has(t.key) || strongBy.get(t.key) === t.line) && list.findIndex((u) => u.line === t.line && u.key === t.key) === i)
    // Longest first, and full names before key words, so the most specific name claims the words.
    .sort((a, b) => b.words.length - a.words.length || Number(b.strong) - Number(a.strong));
  return steps.map(({ text }) => {
    // "While the rice cooks, …" points back to an earlier step; it doesn't use the rice again.
    const x = words(text.replace(/\bwhile\b[^,.;]*[,;]/gi, ' '));
    const taken = new Array<string | null>(x.length).fill(null);
    const found = new Set<number>();
    for (const t of terms) {
      for (let i = 0; i + t.words.length <= x.length; i++) {
        if (!t.words.every((w, j) => x[i + j] === w)) continue;
        const span = t.words.map((_, j) => taken[i + j]);
        const key = t.key;
        // Free words, or words already claimed by the same name (two lines called "oil" both count).
        if (span.every((s) => s === null || s === key)) {
          for (let j = 0; j < t.words.length; j++) taken[i + j] = key;
          found.add(t.line);
        }
      }
    }
    return [...found].sort((a, b) => a - b);
  });
}

/** Ingredient name without the bracketed extras, for compact step lists: "Brown rice (raw)" → "Brown rice". */
export const shortIngredientName = (name: string) => name.replace(/\s*\([^)]*\)/g, '').trim();
