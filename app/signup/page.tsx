"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AuthFrame } from "@/components/auth-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [checkEmail, setCheckEmail] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const fullName = String(form.get("full_name"));
    const orgName = String(form.get("org_name"));
    const phone = String(form.get("phone") || "") || null;

    const supabase = createClient();
    const { data, error: signErr } = await supabase.auth.signUp({ email, password });
    if (signErr) { setError(signErr.message); setLoading(false); return; }

    // Email confirmation on -> no session yet; tell the user to confirm, org is created on first sign-in.
    if (!data.session) {
      // stash owner details so they can be applied after confirmation isn't trivial without a session;
      // simplest: ask them to confirm, then finish setup is created here only when a session exists.
      setCheckEmail(true);
      setLoading(false);
      return;
    }

    const { error: rpcErr } = await supabase.rpc("create_org_and_owner", {
      org_name: orgName, full_name: fullName, phone,
    });
    if (rpcErr) { setError(rpcErr.message); setLoading(false); return; }

    router.push("/");
    router.refresh();
  }

  if (checkEmail) {
    return (
      <AuthFrame
        title="Confirm your email"
        subtitle="We sent you a link to verify your address."
        footer={<Link href="/login" className="font-medium text-primary hover:underline">Back to sign in</Link>}
      >
        <p className="text-sm text-muted-foreground">
          Open the link, then sign in to finish setting up your organization.
        </p>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      title="Create your store"
      subtitle="Set up your organization and owner account."
      footer={<>Already have an account? <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link></>}
    >
      <form onSubmit={onSubmit} className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="org_name">Organization name</Label>
          <Input id="org_name" name="org_name" placeholder="e.g. Al Rahman Estates" required />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="full_name">Your name</Label>
          <Input id="full_name" name="full_name" required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" type="tel" placeholder="optional" />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={6} required />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={loading} className="mt-1">
          {loading && <Loader2 className="animate-spin" />} Create organization
        </Button>
      </form>
    </AuthFrame>
  );
}
