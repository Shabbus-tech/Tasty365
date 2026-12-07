"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { FolderPlus, Pencil, Search, Trash2 } from "lucide-react";
import { listCookedHistory, type RecipeCollection } from "@tasty365/api";
import { getRecipe } from "@tasty365/content";
import { SAVED_SORTS, SAVED_SORT_KEYS, addDays, filterSaved, isSavedSort, localDateKey, type Recipe, type SavedSort } from "@tasty365/core";
import { Button, NotConfigured, Notice, Spinner } from "@/components/ui";
import { useSaved } from "@/lib/account-hooks";
import { useRecentlyViewed } from "@/lib/recently-viewed";
import { getSupabase } from "@/lib/supabase";
import { useCollections } from "@/lib/use-collections";
import { RecipeCard } from "./recipe-card";

const GRID = "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10";
const known = (slugs: readonly string[]) => slugs.map(getRecipe).filter((r): r is Recipe => !!r);
const chip = (active: boolean) =>
  `inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium ring-1 transition-colors ${active ? "bg-primary text-on-primary ring-primary" : "bg-surface ring-border hover:ring-text-subtle"}`;
const input = "min-h-11 w-full rounded-full border border-border bg-surface px-4 outline-none focus:border-text";

export function SavedList() {
  const { state, signedIn, saved, loaded, error } = useSaved();
  if (state.status === "unconfigured") return <NotConfigured />;
  if (state.status === "loading" || (signedIn && !loaded)) return <Spinner label="Loading saved recipes" />;
  return (
    <div className="space-y-14">
      {!signedIn ? (
        <div className="space-y-3 rounded-3xl bg-surface-muted p-6 md:p-7">
          <p className="text-text-muted">Sign in to save recipes, sort them into collections and find them on any device.</p>
          <Link href="/login?next=/saved" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary">
            Sign in
          </Link>
        </div>
      ) : error ? (
        <Notice tone="error">{error}</Notice>
      ) : (
        <SavedRecipes saved={saved} />
      )}
      {signedIn && <RecentlyCooked />}
      <RecentlyViewed />
    </div>
  );
}

function SavedRecipes({ saved }: { saved: Set<string> }) {
  const { collections, error: collectionsError, create, rename, remove } = useCollections();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SavedSort>("recent");
  const [active, setActive] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // A saved recipe may have been retired from the catalogue; skip it quietly.
  const recipes = useMemo(() => known([...saved]), [saved]);
  // Unsaving takes a recipe out of every collection (the database does the same).
  const inSaved = (c: RecipeCollection) => c.slugs.filter((s) => saved.has(s) && getRecipe(s));
  const current = collections.find((c) => c.id === active) ?? null;
  const shown = filterSaved(recipes, { query, sort, only: current ? new Set(current.slugs) : undefined });

  if (!recipes.length)
    return (
      <div className="space-y-3 rounded-3xl bg-surface-muted p-8 text-center">
        <p className="text-lg font-semibold">Nothing saved yet</p>
        <p className="text-text-muted">Tap the heart on any recipe to keep it here.</p>
        <Link href="/discover" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary">
          Discover recipes
        </Link>
      </div>
    );

  const pick = (id: number | null) => {
    setActive(id);
    setEditing(false);
    setConfirmDelete(false);
    setMessage(null);
  };

  return (
    <section aria-label="Your saved recipes" className="space-y-6">
      <div className="space-y-3">
        <ul className="flex flex-wrap gap-2" aria-label="Collections">
          <li>
            <button type="button" aria-pressed={active === null} onClick={() => pick(null)} className={chip(active === null)}>
              All saved <span className="opacity-75">{recipes.length}</span>
            </button>
          </li>
          {collections.map((c) => (
            <li key={c.id}>
              <button type="button" aria-pressed={active === c.id} onClick={() => pick(c.id)} className={chip(active === c.id)}>
                {c.name} <span className="opacity-75">{inSaved(c).length}</span>
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => setCreating((v) => !v)} aria-expanded={creating} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-primary">
              <FolderPlus size={16} aria-hidden /> New collection
            </button>
          </li>
        </ul>
        {creating && (
          <NameForm
            label="Collection name"
            submit="Create"
            placeholder="e.g. Weeknight dinners"
            onCancel={() => setCreating(false)}
            onSubmit={async (name) => {
              const r = await create(name);
              if (r.ok) {
                setCreating(false);
                pick(r.id ?? null);
                setMessage(`Created “${name.trim()}”. Add recipes with “Add to collection” under any saved recipe.`);
              }
              return r;
            }}
          />
        )}
        {collectionsError && <Notice tone="error">{collectionsError}</Notice>}
      </div>

      {current && (
        <div className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
          {editing ? (
            <NameForm
              label="New name"
              submit="Rename"
              initial={current.name}
              onCancel={() => setEditing(false)}
              onSubmit={async (name) => {
                const r = await rename(current.id, name);
                if (r.ok) setEditing(false);
                return r;
              }}
            />
          ) : confirmDelete ? (
            <div role="alertdialog" aria-labelledby="delete-collection" className="flex flex-wrap items-center gap-3">
              <p id="delete-collection" className="text-sm">Delete “{current.name}”? Its recipes stay saved.</p>
              <Button
                variant="danger"
                onClick={async () => {
                  const r = await remove(current.id);
                  if (r.ok) pick(null);
                  else setMessage(r.error);
                }}
              >
                Delete collection
              </Button>
              <Button variant="secondary" onClick={() => setConfirmDelete(false)}>Keep it</Button>
            </div>
          ) : (
            <>
              <h2 className="mr-auto text-2xl">{current.name}</h2>
              <Button variant="ghost" onClick={() => setEditing(true)} aria-label={`Rename ${current.name}`}>
                <Pencil size={16} aria-hidden /> Rename
              </Button>
              <Button variant="ghost" onClick={() => setConfirmDelete(true)} aria-label={`Delete ${current.name}`}>
                <Trash2 size={16} aria-hidden /> Delete
              </Button>
            </>
          )}
        </div>
      )}
      {message && <p role="status" className="text-sm text-text-muted">{message}</p>}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block sm:max-w-sm sm:flex-1">
          <span className="sr-only">Search saved recipes</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" size={18} aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search saved recipes" className={`${input} pl-11`} />
        </label>
        <label className="text-sm font-medium">
          <span className="mr-2">Sort</span>
          <select value={sort} onChange={(e) => isSavedSort(e.target.value) && setSort(e.target.value)} className="rounded-full border border-border bg-surface px-3 py-2">
            {SAVED_SORT_KEYS.map((k) => (
              <option key={k} value={k}>{SAVED_SORTS[k]}</option>
            ))}
          </select>
        </label>
      </div>

      <p className="text-sm text-text-muted" aria-live="polite">
        {shown.length} {shown.length === 1 ? "recipe" : "recipes"}
      </p>
      {shown.length ? (
        <ul className={GRID}>
          {shown.map((r) => (
            <li key={r.slug} className="relative flex flex-col gap-2">
              <div className="flex-1"><RecipeCard recipe={r} /></div>
              <CollectionPicker recipe={r} collections={collections} />
            </li>
          ))}
        </ul>
      ) : current && !query ? (
        <p className="rounded-2xl bg-surface-muted p-8 text-center text-text-muted">
          No recipes in “{current.name}” yet. Pick <strong>All saved</strong>, then use <strong>Add to collection</strong> under a recipe.
        </p>
      ) : (
        <p className="rounded-2xl bg-surface-muted p-8 text-center text-text-muted">
          No saved recipe matches “{query}”.{" "}
          <button type="button" onClick={() => setQuery("")} className="font-semibold text-primary">Clear search</button>
        </p>
      )}
    </section>
  );
}

function NameForm({
  label,
  submit,
  initial = "",
  placeholder,
  onSubmit,
  onCancel,
}: {
  label: string;
  submit: string;
  initial?: string;
  placeholder?: string;
  onSubmit: (name: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const id = useId();
  const go = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await onSubmit(name);
    setBusy(false);
    setError(r.ok ? null : r.error);
  };
  return (
    <form onSubmit={go} className="flex w-full flex-wrap items-start gap-2">
      <label htmlFor={id} className="sr-only">{label}</label>
      <input
        id={id}
        autoFocus
        value={name}
        maxLength={60}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${input} max-w-xs flex-1`}
      />
      <Button type="submit" disabled={busy}>{submit}</Button>
      <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      {error && <p id={`${id}-error`} role="alert" className="w-full text-sm text-danger">{error}</p>}
    </form>
  );
}

function CollectionPicker({ recipe, collections }: { recipe: Recipe; collections: RecipeCollection[] }) {
  const { toggle, create } = useCollections();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useId();
  const count = collections.filter((c) => c.slugs.includes(recipe.slug)).length;
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  return (
    <div className="text-sm">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        aria-label={`Collections for ${recipe.title}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-primary"
      >
        <FolderPlus size={15} aria-hidden />
        {count ? `In ${count} ${count === 1 ? "collection" : "collections"}` : "Add to collection"}
      </button>
      {open && (
        <div id={panel} onKeyDown={(e) => e.key === "Escape" && close()} className="absolute inset-x-0 top-full z-20 mt-1 space-y-3 rounded-2xl bg-surface p-3 shadow-lg ring-1 ring-border">
          {collections.length ? (
            <fieldset className="space-y-1">
              <legend className="sr-only">Collections for {recipe.title}</legend>
              {collections.map((c) => (
                <label key={c.id} className="flex min-h-9 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={c.slugs.includes(recipe.slug)}
                    onChange={async (e) => {
                      const r = await toggle(c.id, recipe.slug, e.target.checked);
                      setError(r.ok ? null : r.error);
                    }}
                    className="size-4 accent-primary"
                  />
                  {c.name}
                </label>
              ))}
            </fieldset>
          ) : (
            <p className="text-text-muted">No collections yet. Make one:</p>
          )}
          <NewAndAdd
            onCreate={async (name) => {
              const r = await create(name);
              if (r.ok && r.id) {
                const t = await toggle(r.id, recipe.slug, true);
                return t;
              }
              return r;
            }}
          />
          {error && <p role="alert" className="text-danger">{error}</p>}
          <button type="button" onClick={close} className="font-semibold text-primary">Done</button>
        </div>
      )}
    </div>
  );
}

function NewAndAdd({ onCreate }: { onCreate: (name: string) => Promise<{ ok: true } | { ok: false; error: string }> }) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const id = useId();
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await onCreate(name);
        setError(r.ok ? null : r.error);
        if (r.ok) setName("");
      }}
      className="space-y-1"
    >
      <div className="flex flex-wrap gap-2">
        <label htmlFor={id} className="sr-only">New collection name</label>
        <input id={id} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="New collection" className="min-h-9 min-w-[7rem] flex-1 rounded-full border border-border px-3 outline-none focus:border-text" />
        <button type="submit" className="shrink-0 rounded-full px-3 font-semibold text-primary ring-1 ring-border">Add</button>
      </div>
      {error && <p role="alert" className="text-danger">{error}</p>}
    </form>
  );
}

function RecentlyCooked() {
  const [slugs, setSlugs] = useState<string[] | null>(null);
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    let live = true;
    listCookedHistory(supabase, addDays(localDateKey(new Date()), -60))
      .then((h) => live && setSlugs([...new Set(h.map((x) => x.slug))]))
      .catch(() => live && setSlugs([]));
    return () => {
      live = false;
    };
  }, []);
  const recipes = known(slugs ?? []).slice(0, 4);
  if (!recipes.length) return null;
  return (
    <section aria-labelledby="recent-cooked" className="space-y-4">
      <h2 id="recent-cooked" className="text-2xl">Recently cooked</h2>
      <ul className={GRID}>
        {recipes.map((r) => <li key={r.slug}><RecipeCard recipe={r} /></li>)}
      </ul>
    </section>
  );
}

function RecentlyViewed() {
  const [slugs, clear] = useRecentlyViewed();
  const recipes = known(slugs).slice(0, 8);
  if (!recipes.length) return null;
  return (
    <section aria-labelledby="recent-viewed" className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="recent-viewed" className="text-2xl">Recently viewed</h2>
        <button type="button" onClick={clear} className="text-sm font-semibold text-primary">Clear</button>
      </div>
      <p className="text-sm text-text-muted">Kept on this device only.</p>
      <ul className={GRID}>
        {recipes.map((r) => <li key={r.slug}><RecipeCard recipe={r} /></li>)}
      </ul>
    </section>
  );
}
