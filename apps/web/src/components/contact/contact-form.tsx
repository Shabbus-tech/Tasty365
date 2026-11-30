"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { sendContactMessage } from "@tasty365/api";
import { CONTACT_TOPIC_LABELS, CONTACT_TOPICS, type ContactTopic } from "@tasty365/core";
import { Button, Notice, NotConfigured } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";

const field = "w-full rounded-md border border-border bg-surface px-4 py-3 outline-none focus:border-primary";

export function ContactForm() {
  const supabase = getSupabase();
  const { state } = useAccount();
  const signedInEmail = state.status === "signed_in" ? (state.session.user.email ?? "") : "";
  const [name, setName] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [topic, setTopic] = useState<ContactTopic>("general");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot: real people never fill this
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (!supabase) return <NotConfigured />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (website) return setSent(true); // quietly ignore bots
    setBusy(true);
    const r = await sendContactMessage(supabase!, { name, email: email ?? signedInEmail, topic, message });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setSent(true);
  }

  if (sent) {
    return (
      <div role="status" className="space-y-3 rounded-2xl bg-secondary-soft p-6 text-center">
        <CheckCircle2 size={40} className="mx-auto text-primary" aria-hidden />
        <p className="text-lg font-semibold text-primary">Thank you — your message has been sent.</p>
        <p className="text-sm text-text-muted">We&rsquo;ll reply to {email ?? signedInEmail} as soon as we can.</p>
        <Link href="/" className="inline-block text-sm font-semibold text-primary underline">Back to home</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl bg-surface p-6 ring-1 ring-border md:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block space-y-2">
          <span className="text-sm font-medium">Your name</span>
          <input required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-medium">Email address</span>
          <input
            required
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            value={email ?? signedInEmail}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
          />
        </label>
      </div>
      <label className="block space-y-2">
        <span className="text-sm font-medium">What is it about?</span>
        <select value={topic} onChange={(e) => setTopic(e.target.value as ContactTopic)} className={field}>
          {CONTACT_TOPICS.map((t) => (
            <option key={t} value={t}>{CONTACT_TOPIC_LABELS[t]}</option>
          ))}
        </select>
      </label>
      <label className="block space-y-2">
        <span className="text-sm font-medium">Message</span>
        <textarea required rows={6} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} className={field} />
        <span className="block text-right text-xs text-text-subtle">{message.length}/2000</span>
      </label>
      {/* Hidden from people and screen readers; catches simple spam bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">
        {busy ? "Sending…" : "Send message"}
      </Button>
      <p className="text-xs text-text-subtle">
        We use your name and email only to reply to you. See our <Link href="/privacy" className="underline">Privacy Policy</Link>.
        Please don&rsquo;t include health or payment details.
      </p>
    </form>
  );
}
