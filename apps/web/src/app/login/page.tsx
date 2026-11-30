import type { Metadata } from "next";
import Image from "next/image";
import { brand } from "@tasty365/core";
import { LoginForm } from "@/components/account/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <Image src="/brand/logo.png" alt={`${brand.name} — ${brand.tagline}`} width={1200} height={829} priority className="mx-auto h-auto w-56" />
      <LoginForm />
    </div>
  );
}
