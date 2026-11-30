"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";
import { normaliseFreeTextList } from "@tasty365/core";
import { Button } from "./ui";

/**
 * Free-text list entered as removable chips (e.g. custom allergies, disliked ingredients).
 * Enter or comma adds; each chip has a remove button; optional one-tap suggestions.
 */
export function TagInput({
  label,
  help,
  values,
  onChange,
  placeholder,
  suggestions = [],
  max = 50,
}: {
  label: string;
  help?: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
  max?: number;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const next = normaliseFreeTextList([...values, ...raw.split(",")]).map((v) => v.slice(0, 40)).slice(0, max);
    onChange(next);
    setText("");
  };
  const remaining = suggestions.filter((s) => !values.includes(s.toLowerCase()));
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {help && <p className="text-sm text-text-muted">{help}</p>}
      <div className="flex gap-2">
        <input
          id={id}
          value={text}
          onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (text.trim()) add(text);
            }
          }}
          placeholder={placeholder}
          maxLength={40}
          className="min-w-0 flex-1 rounded-md border border-border bg-surface px-4 py-3 outline-none focus:border-primary"
        />
        <Button type="button" variant="secondary" onClick={() => text.trim() && add(text)} disabled={!text.trim()}>
          Add
        </Button>
      </div>
      {values.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={`${label}: added`}>
          {values.map((v) => (
            <li key={v} className="inline-flex items-center gap-1 rounded-full bg-secondary-soft py-1 pl-3 pr-1 text-sm font-medium text-primary">
              {v}
              <button
                type="button"
                onClick={() => onChange(values.filter((x) => x !== v))}
                aria-label={`Remove ${v}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-surface"
              >
                <X size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {remaining.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-text-subtle">Quick add:</span>
          {remaining.map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="rounded-full px-3 py-1 text-text-muted ring-1 ring-border hover:ring-secondary">
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
