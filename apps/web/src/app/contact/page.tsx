import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@tasty365/core";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = { title: "Contact us", description: `Questions, feedback or recipe ideas for ${brand.name}.` };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Contact us</h1>
        <p className="text-text-muted">
          Questions, feedback, a recipe idea or a problem? Send us a message and we&rsquo;ll reply by email. You might find a quick
          answer in the <Link href="/faq" className="font-semibold text-primary underline">FAQ</Link>.
        </p>
      </header>
      <ContactForm />
    </div>
  );
}
