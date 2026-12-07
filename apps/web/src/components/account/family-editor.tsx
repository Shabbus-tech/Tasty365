"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deleteFamilyMember, saveFamilyMember, setFamilyMemberIncluded } from "@tasty365/api";
import {
  ALLERGENS,
  ALLERGEN_LABELS,
  EMPTY_FAMILY_MEMBER,
  MAX_FAMILY_MEMBERS,
  USER_DIETS,
  USER_DIET_LABELS,
  brand,
  dietsLabel,
  familyNames,
  profileFromRow,
  toggleDiet,
  type FamilyMember,
  type FamilyMemberInput,
  type HouseholdMemberRow,
  type ProfileRow,
} from "@tasty365/core";
import { TagInput } from "@/components/tag-input";
import { Button, Choice, Notice } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { reloadAccount } from "@/lib/use-account";

const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
const toInput = (f: FamilyMember): FamilyMemberInput => {
  return { name: f.name, diets: f.diets, allergies: f.allergies, customAllergies: f.customAllergies, dislikedIngredients: f.dislikedIngredients, included: f.included, allergyDataConsent: f.allergyDataConsent };
};

/**
 * Family profiles: the people the user cooks for. Saved members are applied everywhere the
 * profile is (diet and allergies as hard filters), so the account is reloaded after each change.
 */
export function FamilyEditor({ profile }: { profile: ProfileRow }) {
  const members = profile.household_members ?? [];
  const family = profileFromRow(profile).family ?? [];
  const [editing, setEditing] = useState<{ row: HouseholdMemberRow; input: FamilyMemberInput } | "new" | null>(null);
  const [removing, setRemoving] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The switch moves at once; the saved value takes over when the account reloads.
  const [switching, setSwitching] = useState<Record<number, boolean>>({});
  const supabase = getSupabase()!;
  const included = familyNames(family);

  return (
    <section id="family" aria-labelledby="family-heading" className="scroll-mt-24 space-y-4 rounded-3xl bg-surface-muted p-6 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="family-heading" className="text-xl font-bold">Family</h2>
        {editing === null && members.length < MAX_FAMILY_MEMBERS && (
          <Button variant="secondary" onClick={() => setEditing("new")}>
            <Plus size={16} aria-hidden /> Add a family member
          </Button>
        )}
      </div>
      <p className="text-sm text-text-muted">
        Add the people you cook for. Their diets and allergies are applied together with yours, so suggestions, the planner and
        search suit everyone at the table. Switch someone off when they&rsquo;re away.
      </p>
      {included && <p className="text-sm font-medium">Suggestions suit you and {included}.</p>}
      {error && <Notice tone="error">{error}</Notice>}

      {members.length > 0 && (
        <ul className="divide-y divide-border rounded-2xl bg-surface ring-1 ring-border">
          {members.map((m, i) => {
            const f = family[i]!;
            const allergies = [...f.allergies.map((a) => ALLERGEN_LABELS[a]), ...f.customAllergies];
            return (
              <li key={m.id} className="space-y-3 p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-sm text-text-muted">
                      {dietsLabel(f.diets)}
                      {allergies.length ? ` · Allergic to ${allergies.join(", ")}` : ""}
                      {f.dislikedIngredients.length ? ` · Doesn’t enjoy ${f.dislikedIngredients.join(", ")}` : ""}
                    </p>
                  </div>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={switching[m.id] ?? m.included}
                      onChange={async (e) => {
                        const on = e.target.checked;
                        setSwitching((x) => ({ ...x, [m.id]: on }));
                        const r = await setFamilyMemberIncluded(supabase, m.id, on);
                        setError(r.ok ? null : r.error);
                        await reloadAccount();
                        setSwitching((x) => Object.fromEntries(Object.entries(x).filter(([k]) => Number(k) !== m.id)));
                      }}
                      className="h-5 w-5 accent-[var(--t-color-primary)]"
                    />
                    Include {m.name}
                  </label>
                </div>
                {removing === m.id ? (
                  <div role="alertdialog" aria-labelledby={`remove-${m.id}`} className="flex flex-wrap items-center gap-3">
                    <p id={`remove-${m.id}`} className="text-sm">Remove {m.name} and everything saved about them?</p>
                    <Button
                      variant="danger"
                      onClick={async () => {
                        const r = await deleteFamilyMember(supabase, m.id);
                        setError(r.ok ? null : r.error);
                        setRemoving(null);
                        await reloadAccount();
                      }}
                    >
                      Remove
                    </Button>
                    <Button variant="ghost" onClick={() => setRemoving(null)}>Keep</Button>
                  </div>
                ) : (
                  editing === null && (
                    <div className="flex gap-2">
                      <Button variant="ghost" className="!px-3" onClick={() => setEditing({ row: m, input: toInput(f) })} aria-label={`Edit ${m.name}`}>
                        <Pencil size={16} aria-hidden /> Edit
                      </Button>
                      <Button variant="ghost" className="!px-3" onClick={() => setRemoving(m.id)} aria-label={`Remove ${m.name}`}>
                        <Trash2 size={16} aria-hidden /> Remove
                      </Button>
                    </div>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}
      {members.length >= MAX_FAMILY_MEMBERS && <p className="text-sm text-text-muted">You can add up to {MAX_FAMILY_MEMBERS} family members.</p>}

      {editing !== null && (
        <MemberForm
          key={editing === "new" ? "new" : editing.row.id}
          initial={editing === "new" ? EMPTY_FAMILY_MEMBER : editing.input}
          title={editing === "new" ? "Add a family member" : `Edit ${editing.row.name}`}
          onCancel={() => setEditing(null)}
          onSave={async (input) => {
            const r = await saveFamilyMember(supabase, input, { existing: editing === "new" ? undefined : editing.row, all: members });
            if (!r.ok) return r.error;
            await reloadAccount();
            setEditing(null);
            return null;
          }}
        />
      )}
    </section>
  );
}

function MemberForm({
  initial,
  title,
  onSave,
  onCancel,
}: {
  initial: FamilyMemberInput;
  title: string;
  onSave: (m: FamilyMemberInput) => Promise<string | null>;
  onCancel: () => void;
}) {
  const [m, setM] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<FamilyMemberInput>) => {
    setError(null);
    setM((x) => ({ ...x, ...patch }));
  };
  const diets = m.diets ?? [];
  const allergies = m.allergies ?? [];
  const custom = m.customAllergies ?? [];
  const hasAllergies = allergies.length > 0 || custom.length > 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const problem = await onSave(m);
    setBusy(false);
    setError(problem);
  };

  return (
    <form onSubmit={submit} aria-label={title} className="space-y-5 rounded-2xl bg-surface p-5 ring-1 ring-border">
      <h3 className="text-lg font-bold">{title}</h3>
      <label className="block max-w-sm space-y-2">
        <span className="text-sm font-medium">Name or nickname</span>
        <input
          value={m.name}
          onChange={(e) => set({ name: e.target.value })}
          maxLength={60}
          autoFocus
          placeholder="e.g. Dadi, Aarav"
          className="w-full rounded-xl border border-border bg-surface px-4 py-3 outline-none focus:border-text"
        />
      </label>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">How do they eat?</legend>
        <div role="group" aria-label="Their diet" className="grid gap-2 sm:grid-cols-2">
          {USER_DIETS.map((d) => (
            <Choice key={d} multi selected={diets.includes(d)} onToggle={() => set({ diets: toggleDiet(diets, d) })} label={USER_DIET_LABELS[d].label} />
          ))}
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Allergies</legend>
        <div role="group" aria-label="Their allergies" className="grid gap-2 sm:grid-cols-2">
          {ALLERGENS.map((a) => (
            <Choice key={a} multi selected={allergies.includes(a)} onToggle={() => set({ allergies: toggle(allergies, a) })} label={ALLERGEN_LABELS[a]} />
          ))}
        </div>
      </fieldset>
      <TagInput label="Other allergies" values={custom} onChange={(customAllergies) => set({ customAllergies })} placeholder="e.g. coconut" max={20} />
      <TagInput label="Doesn’t enjoy" values={m.dislikedIngredients ?? []} onChange={(dislikedIngredients) => set({ dislikedIngredients })} placeholder="e.g. karela" max={50} />
      {hasAllergies && (
        <label className="flex items-start gap-3 rounded-2xl bg-surface-muted p-4">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 accent-[var(--t-color-primary)]"
            checked={m.allergyDataConsent}
            onChange={(e) => set({ allergyDataConsent: e.target.checked })}
          />
          <span className="text-sm">
            I agree to <strong>{brand.name} storing their allergy information</strong> to filter recipes, and I have their permission
            (or I&rsquo;m their parent or guardian). I can remove it at any time.
          </span>
        </label>
      )}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
