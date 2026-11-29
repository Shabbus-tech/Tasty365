import type { Metadata } from "next";
import { brand } from "@tasty365/core";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="29 November 2026">
      <p>By using {brand.name} you agree to these terms.</p>

      <h2>General cooking guidance, not medical advice</h2>
      <p>
        {brand.name} provides recipes, nutrition estimates and meal-planning tools for general information. It is
        not medical, dietetic or nutritional treatment advice and is not a substitute for a qualified
        professional. If you have a medical condition or special dietary needs, consult a doctor or registered
        dietitian.
      </p>

      <h2>Allergies</h2>
      <p>
        We filter recipes using the allergies you tell us about and the ingredient information we hold, but we
        cannot guarantee that a recipe or a packaged ingredient is free from any allergen. Always check
        ingredient labels and recipes yourself before cooking or eating.
      </p>

      <h2>Nutrition information</h2>
      <p>
        Nutrition values are calculated from standard food composition data and are estimates. Actual values vary
        with ingredients, brands, portion sizes and cooking methods.
      </p>

      <h2>Your account</h2>
      <p>
        Keep access to your email account secure, as it is used to sign in. You can delete your account at any
        time from your profile.
      </p>

      <h2>Acceptable use</h2>
      <p>Do not misuse the service, attempt to access other users&rsquo; data, or copy content for redistribution.</p>

      <h2>Subscriptions</h2>
      <p>Premium plans, when available, will be described with their prices and renewal terms before purchase.</p>

      <h2>Changes</h2>
      <p>We may update these terms and will tell you about significant changes in the app.</p>
    </LegalPage>
  );
}
