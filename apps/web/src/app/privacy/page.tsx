import Link from "next/link";
import type { Metadata } from "next";
import { brand } from "@tasty365/core";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="7 December 2026">
      <p>
        This policy explains what {brand.name} collects, why, and the choices you have. We follow India&rsquo;s
        Digital Personal Data Protection Act, 2023 (DPDP Act).
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Account:</strong> your email address, used to sign you in with a one-time link or code. If you continue with Google, we receive your name, email address and profile picture from Google; we use only your email address and, if you choose, your first name.</li>
        <li><strong>Messages you send us:</strong> if you use the contact form, your name, email address, the topic and your message, used only to reply to you and improve the app.</li>
        <li><strong>Name (optional):</strong> the first name you give us, used to greet you.</li>
        <li><strong>Food preferences:</strong> diet, cuisines, goals, household size, cooking time, budget and ingredients you dislike.</li>
        <li><strong>Allergy information</strong> — only with your explicit consent, and only to hide recipes that may not be safe for you.</li>
        <li><strong>Family members (optional):</strong> a name or nickname, diet, foods they don&rsquo;t enjoy and — only when you confirm you have their permission (or are their parent or guardian) — their allergies, used only to suggest recipes that suit everyone you cook for. You can switch a member off or remove them at any time.</li>
        <li><strong>Subscriptions:</strong> if you buy Premium, the app store (Apple or Google) processes the payment and our subscription provider, RevenueCat, tells us your plan and renewal date. We never see your card or UPI details.</li>
        <li><strong>Usage:</strong> recipes you save (and the collections you sort them into), plan or cook, used to show your lists and improve recommendations.</li>
        <li><strong>Food diary (optional):</strong> what you log as eaten — recipes and servings, or short notes you type — with the date and meal, used only to show you your own totals. We don&rsquo;t set calorie targets or judge what you eat. Remove any entry at any time.</li>
      </ul>
      <p>We do not collect medical records, and we do not sell your personal data.</p>

      <h2>How we use it</h2>
      <ul>
        <li>To sign you in and keep your account secure.</li>
        <li>To filter and recommend recipes that match your diet and allergies.</li>
        <li>To improve the service, using aggregated or de-identified data where possible.</li>
      </ul>

      <h2>Consent and withdrawal</h2>
      <p>
        You can remove your allergy information or withdraw consent at any time from your profile. When you
        withdraw consent, we delete the allergy information we hold.
      </p>

      <h2>Where data is stored</h2>
      <p>
        Your data is stored with our database provider, Supabase, protected by access rules that allow only you
        to read or change your own profile.
      </p>
      <p>
        Some things stay only on your device and are never sent to us: the recipes you recently viewed and
        your menu language. Clearing your browser or app data removes them.
      </p>
      <p>
        Questions you type into Ask are answered from our recipe database, not sent to an AI service, and are not
        saved to your account. On the website the question is part of the page address, so it can appear in our
        hosting provider&rsquo;s standard request logs.
      </p>

      <h2>Your rights</h2>
      <ul>
        <li>See and correct your information in your profile.</li>
        <li><strong>Get a copy of your data</strong> at any time from Profile → Your data → Download my data.</li>
        <li>
          <strong>Delete your account</strong> at any time from Profile → Delete account. This permanently removes
          your account, preferences, family members and everything else we store about you.
        </li>
        <li>Contact us with questions or complaints through our <Link className="underline" href="/contact">contact page</Link> (choose “Privacy or my data”).</li>
      </ul>

      <h2>Children</h2>
      <p>{brand.name} is not intended for children under 18 without a parent or guardian&rsquo;s consent.</p>

      <h2>Changes</h2>
      <p>We will tell you about significant changes to this policy in the app.</p>
    </LegalPage>
  );
}
