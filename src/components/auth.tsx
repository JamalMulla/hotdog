"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { type User, onAuthStateChanged, signInWithPopup } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { apiFetch, auth, googleProvider } from "@/lib/firebase";

export type Role = "admin" | "member";

type Session = { user: User; role: Role; setRole: (role: Role) => void };
const SessionContext = createContext<Session | null>(null);

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [role, setRole] = useState<Role | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, (next) => {
        setUser(next);
        setRole(null);
        setFailed(false);
        if (next) {
          apiFetch("/api/me")
            .then((res) => (res.ok ? res.json() : Promise.reject()))
            .then((me) => setRole(me.role))
            .catch(() => setFailed(true));
        }
      }),
    [],
  );

  if (user === null) return <SignIn />;
  if (failed) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center text-sm text-destructive">
        Couldn&apos;t load your account. Refresh to try again.
      </div>
    );
  }
  if (!user || !role) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }
  return <SessionContext value={{ user, role, setRole }}>{children}</SessionContext>;
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside AuthGate");
  return session;
}

function SignIn() {
  const [pending, setPending] = useState(false);

  const signIn = async () => {
    setPending(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        console.error("sign-in failed", error);
        toast.error("Sign-in failed. Try again.");
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-sm rounded-xl border bg-background p-8 text-center shadow-sm">
        <Logo className="mx-auto size-10" />
        <h1 className="mt-4 text-lg font-semibold tracking-tight">Hotdog or Not</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sign in to your team&apos;s workspace.</p>
        <Button onClick={signIn} disabled={pending} variant="outline" size="lg" className="mt-6 w-full">
          {pending ? <Loader2 className="animate-spin" /> : <GoogleIcon />}
          Continue with Google
        </Button>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}
