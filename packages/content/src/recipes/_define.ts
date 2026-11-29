import type { RecipeSource } from '@tasty365/core';

/** Identity helper for type-checked recipe authoring. */
export const defineRecipe = (r: RecipeSource): RecipeSource => r;

/** Every recipe below is an unreviewed draft until a person cooks it and checks allergens. */
export const DRAFT = { kitchenTested: false, allergensReviewed: false } as const;
