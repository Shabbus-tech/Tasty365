"use client";

import { useSyncExternalStore } from "react";
import { HOME_ROWS, RECIPES, browseQuery, homeRowsFor, pickRecipes } from "@tasty365/content";
import { RecipeRow } from "@/components/home/recipe-row";
import { PANEL } from "@/components/ui";

import { indiaHour } from "@tasty365/core";

const noop = () => () => {};

/** Hour of the day in India; null while rendering on the server (static page). */
function useIndiaHour(): number | null {
  return useSyncExternalStore(noop, () => indiaHour(), () => null);
}

/**
 * Home page recipe rows, ordered for the time of day in India: breakfast and smoothies in the
 * morning (then lunch and dinner), lunch at midday, snacks in the evening, dinner at night.
 * `part="top"` renders the first two rows (above the planner banner), `part="rest"` the others.
 */
export function HomeRows({ part }: { part: "top" | "rest" }) {
  const hour = useIndiaHour();
  const rows = hour === null ? HOME_ROWS : homeRowsFor(hour);
  const shown = part === "top" ? rows.slice(0, 2) : rows.slice(2);
  return (
    <>
      {shown.map(({ match, filter, ...row }) => (
        <RecipeRow key={row.id} {...row} className={PANEL} href={`/discover?${browseQuery(filter)}`} recipes={pickRecipes(RECIPES, match)} />
      ))}
    </>
  );
}
