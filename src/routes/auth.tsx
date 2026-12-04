import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { NOINDEX_META } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Shield } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — MisterShah" }, ...NOINDEX_META] }),
  component: AuthPage,
  validateSearch: (s: Record<string, unknown>) => ({ mode: (s.mode as string) === "signup" ? "signup" : "signin" as "signin" | "signup" }),
});

function AuthPage() {
  const nav = useNavigate();
  const { mode } = useSearch({ from: "/auth" });
  const [isSignup, setIsSignup] = useState(mode === "signup");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData(e.currentTarget);
      const email = z.string().email().parse(fd.get("email"));
      const password = z.string().min(6).parse(fd.get("password"));
      const fn = isSignup
        ? supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } })
        : supabase.auth.signInWithPassword({ email, password });
      const { error } = await fn;
      if (error) throw error;
      toast.success(isSignup ? "Account created" : "Welcome back");
      nav({ to: "/admin" });
    } catch (err) {
      toast.error(err instanceof z.ZodError ? "Enter valid email and 6+ character password" : (err as Error).message);
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-card/70 backdrop-blur border-border card-shadow">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg gradient-bg"><Shield className="h-5 w-5 text-primary-foreground" /></div>
          <div>
            <h1 className="text-xl font-bold">{isSignup ? "Create admin account" : "Admin sign in"}</h1>
            <p className="text-xs text-muted-foreground">Only the configured admin email gets dashboard access.</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
          <div><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" required autoComplete={isSignup ? "new-password" : "current-password"} minLength={6} /></div>
          <Button disabled={loading} className="w-full gradient-bg text-primary-foreground border-0 gap-2" size="lg">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}{isSignup ? "Create account" : "Sign in"}
          </Button>
        </form>
        <button className="text-xs text-muted-foreground mt-4 hover:text-primary w-full text-center" onClick={() => setIsSignup(v => !v)}>
          {isSignup ? "Already have an account? Sign in" : "Need to create the admin account? Sign up"}
        </button>
      </Card>
    </div>
  );
}
