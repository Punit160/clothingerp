"use client";

import { Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OPENING_PASSWORD } from "@/lib/secret";
import { messageOf } from "@/lib/utils";
import { company } from "@/mocks/company";
import { signIn } from "@/services/auth";
import { useUiStore } from "@/stores/ui-store";

const shades = [
  { name: "Sky", swatch: "bg-info" },
  { name: "Ivory", swatch: "bg-sidebar-foreground" },
  { name: "Indigo", swatch: "bg-primary" },
  { name: "Navy", swatch: "bg-primary-hover" },
];

const floor = ["Fabric", "Cut", "Sew", "Finish", "Shop"];

const pieces = [
  { name: "Oxford Shirt", detail: "Sky · M · Line 1", stage: "Cutting" },
  { name: "Banarasi saree", detail: "Ivory · Free · Line 2", stage: "Sewing" },
  { name: "Denim jeans", detail: "Indigo · 32 · Line 3", stage: "Finishing" },
];

const shops = [
  { name: "Kalbadevi HO", note: "Head office" },
  { name: "Andheri Store", note: "Shop" },
  { name: "Bhiwandi WH", note: "Godown" },
];

const sizes = ["S", "M", "L", "XL", "28", "30", "32", "Free"];

function Mark() {
  return (
    <span className="grid h-9 w-9 shrink-0 grid-cols-2 gap-0.5 rounded-lg bg-primary p-1.5 shadow-soft" aria-hidden>
      <span className="rounded-[2px] bg-primary-foreground" />
      <span className="rounded-[2px] bg-primary-foreground/50" />
      <span className="col-span-2 rounded-[2px] bg-primary-foreground/80" />
    </span>
  );
}

export function LoginScreen() {
  const router = useRouter();
  const setSignedIn = useUiStore((state) => state.setSignedIn);
  const [login, setLogin] = useState("EMP-001");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async () => {
    setError("");
    if (!login.trim() || !password) {
      setError("Enter your employee code and password.");
      return;
    }
    setPending(true);
    try {
      const user = await signIn(login.trim(), password);
      setSignedIn(user.code);
      router.replace("/dashboard");
    } catch (caught) {
      setError(messageOf(caught));
      setPending(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-card">
      <div className="h-1 shrink-0 bg-primary" />
      <div className="grid min-h-0 flex-1 lg:grid-cols-2">
        <section className="hidden min-h-0 flex-col bg-sidebar text-sidebar-foreground lg:flex">
          <div className="flex items-center justify-between gap-4 border-b border-sidebar-border px-10 py-5 xl:px-12">
            <div className="flex min-w-0 items-center gap-3">
              <Mark />
              <div className="min-w-0">
                <p className="truncate text-section font-semibold">{company.tradeName}</p>
                <p className="truncate text-micro text-sidebar-muted">Clothing ERP</p>
              </div>
            </div>
            <p className="shrink-0 rounded-full border border-sidebar-border px-3 py-1 text-micro tabular-nums text-sidebar-muted">FY {company.fy}</p>
          </div>
          <div className="flex min-h-0 flex-1 flex-col justify-between px-10 py-8 xl:px-12">
            <div>
              <p className="text-micro font-medium uppercase tracking-[0.18em] text-sidebar-muted">Clothing house</p>
              <h2 className="mt-3 max-w-lg text-4xl font-semibold leading-tight tracking-tight">From fabric to the finished piece.</h2>
            </div>
            <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/80 p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-erp font-semibold">Summer 2027</p>
                <p className="text-micro text-sidebar-muted">On the floor</p>
              </div>
              <div className="mt-4 flex gap-4">
                {shades.map((shade) => (
                  <span key={shade.name} className="flex items-center gap-2">
                    <span className={`h-7 w-7 rounded-full border border-sidebar-foreground/20 ${shade.swatch}`} />
                    <span className="text-micro text-sidebar-muted">{shade.name}</span>
                  </span>
                ))}
              </div>
              <ul className="mt-4 divide-y divide-sidebar-border">
                {pieces.map((piece) => (
                  <li key={piece.name} className="flex items-center gap-3 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block text-erp font-medium">{piece.name}</span>
                      <span className="block text-micro text-sidebar-muted">{piece.detail}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-primary/20 px-2 py-0.5 text-micro font-medium text-sidebar-foreground">{piece.stage}</span>
                  </li>
                ))}
              </ul>
              <ol className="mt-3 flex items-center gap-2 border-t border-sidebar-border pt-3">
                {floor.map((step, index) => (
                  <li key={step} className="flex min-w-0 flex-1 items-center gap-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${index < 4 ? "bg-primary" : "bg-sidebar-foreground/30"}`} />
                    <span className="truncate text-micro text-sidebar-muted">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="text-micro font-medium uppercase tracking-[0.16em] text-sidebar-muted">Size run</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <span key={size} className="grid h-9 min-w-9 place-items-center rounded-md border border-sidebar-border px-2 text-micro font-medium tabular-nums">{size}</span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {shops.map((shop) => (
                <div key={shop.name} className="rounded-lg border border-sidebar-border px-3 py-3">
                  <p className="text-erp font-medium">{shop.name}</p>
                  <p className="mt-1 text-micro text-sidebar-muted">{shop.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex min-h-0 flex-col bg-background">
          <div className="flex items-center justify-between border-b border-border px-6 py-4 sm:px-10 lg:px-14">
            <p className="text-micro font-medium uppercase tracking-[0.16em] text-muted-foreground">Clothing ERP</p>
            <p className="text-micro text-muted-foreground">Authorised staff</p>
          </div>
          <form
            className="flex min-h-0 flex-1 flex-col justify-center overflow-auto px-6 py-8 sm:px-10 lg:px-14"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <div className="mx-auto w-full max-w-sm">
              <div className="mb-8 flex items-center gap-3 lg:hidden">
                <Mark />
                <div>
                  <p className="text-section font-semibold">{company.tradeName}</p>
                  <p className="text-micro text-muted-foreground">Clothing ERP</p>
                </div>
              </div>
              <h1 className="text-page font-semibold tracking-tight">Sign in</h1>
              <p className="mt-2 text-erp text-muted-foreground">Employee code or work email. This browser keeps the session until you sign out.</p>
              <div className="mt-8 space-y-4">
                <label className="block text-label font-medium" htmlFor="login">
                  Employee code or email
                  <span className="relative mt-2 block">
                    <UserRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input id="login" autoFocus autoComplete="username" className="h-touch bg-card pl-10" value={login} onChange={(event) => setLogin(event.target.value)} />
                  </span>
                </label>
                <label className="block text-label font-medium" htmlFor="password">
                  Password
                  <span className="relative mt-2 block">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className="h-touch bg-card pl-10 pr-10"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((open) => !open)}
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </button>
                  </span>
                </label>
                {error ? <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-erp text-destructive">{error}</p> : null}
                <Button type="submit" className="h-touch w-full" disabled={pending}>{pending ? "Signing in" : "Sign in"}</Button>
              </div>
              <div className="mt-8 flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-4 py-3 shadow-soft">
                <div>
                  <p className="text-micro font-medium uppercase tracking-[0.14em] text-muted-foreground">Opening password</p>
                  <p className="mt-0.5 font-semibold tabular-nums">{OPENING_PASSWORD}</p>
                </div>
                <p className="text-right text-micro text-muted-foreground">Punit Sukhija<br />EMP-001</p>
              </div>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
