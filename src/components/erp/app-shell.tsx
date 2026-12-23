"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CommandMenu } from "@/components/erp/command-menu";
import { Sidebar } from "@/components/erp/sidebar";
import { ThemeSync } from "@/components/erp/theme-sync";
import { Toaster } from "@/components/erp/toaster";
import { Topbar } from "@/components/erp/topbar";
import { branchKey, useMember } from "@/hooks/use-member";
import { canOpen } from "@/lib/access";
import { cn, messageOf } from "@/lib/utils";
import { openBooks } from "@/services/http";
import { useUiStore } from "@/stores/ui-store";

function MemberDesk() {
  const member = useMember();
  const setBranchId = useUiStore((state) => state.setBranchId);
  useEffect(() => {
    setBranchId(branchKey(member.branch));
  }, [member.code, member.branch, setBranchId]);
  return null;
}

function AccessGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const member = useMember();
  const hiddenDesk = pathname === "/pos" || pathname.startsWith("/pos/") || pathname === "/hr" || pathname.startsWith("/hr/");
  useEffect(() => {
    if (hiddenDesk) router.replace("/dashboard");
  }, [hiddenDesk, router]);
  if (hiddenDesk) return null;
  if (canOpen(member.role, pathname)) return children;
  return (
    <div className="flex h-full items-center justify-center p-6">
      <section className="w-full max-w-md rounded-lg border border-border bg-card p-6 text-center shadow-soft">
        <p className="text-section font-semibold">This desk is outside your role</p>
        <p className="mt-2 text-erp text-muted-foreground">{member.name} is signed in as {member.role}. An owner can open this register, or switch to someone whose role includes it.</p>
      </section>
    </div>
  );
}

function Gate({ children }: { children: ReactNode }) {
  return (
    <div className="h-full min-h-0 overflow-auto bg-background text-erp text-foreground">
      <ThemeSync />
      {children}
      <Toaster />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const member = useMember();
  const signedIn = useUiStore((state) => state.signedIn);
  const setSignedIn = useUiStore((state) => state.setSignedIn);
  const terminal = pathname === "/pos" && canOpen(member.role, pathname);
  const setCommandOpen = useUiStore((state) => state.setCommandOpen);
  const [checked, setChecked] = useState(false);
  const [ready, setReady] = useState(false);
  const [booksError, setBooksError] = useState("");
  const onLogin = pathname === "/login";

  useEffect(() => {
    const code = localStorage.getItem("clothin-session");
    if (code) setSignedIn(code);
    setChecked(true);
  }, [setSignedIn]);

  useEffect(() => {
    if (!checked) return;
    if (!signedIn && !onLogin) router.replace("/login");
    if (signedIn && onLogin) router.replace("/dashboard");
  }, [checked, signedIn, onLogin, router]);

  useEffect(() => {
    if (!checked || !signedIn || onLogin) {
      setReady(false);
      return;
    }
    let live = true;
    openBooks()
      .then(() => { if (live) setReady(true); })
      .catch((caught: unknown) => { if (live) setBooksError(messageOf(caught)); });
    return () => { live = false; };
  }, [checked, signedIn, onLogin]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!useUiStore.getState().signedIn || window.location.pathname === "/login") return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCommandOpen]);

  if (!checked) return null;
  if (onLogin) return signedIn ? null : <Gate>{children}</Gate>;
  if (!signedIn) return null;

  return (
    <div className="app-shell flex h-full min-h-0 min-w-0 overflow-hidden bg-background text-erp text-foreground">
      <ThemeSync />
      <MemberDesk />
      {terminal ? null : <Sidebar />}
      <div className="flex min-w-0 flex-1 flex-col">
        {terminal ? null : <Topbar />}
        <main className="min-h-0 flex-1 overflow-hidden bg-background">
          <div className={cn("h-full min-h-0 w-full", terminal ? "min-w-0" : "mx-auto max-w-content")}>
            {ready ? <AccessGate>{children}</AccessGate> : (
              <div className="flex h-full items-center justify-center p-6">
                <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 text-center shadow-soft">
                  <p className="text-section font-semibold">{booksError ? "Books service is unavailable" : "Opening the books"}</p>
                  <p className="mt-2 text-erp text-muted-foreground">{booksError || "Loading company ledgers from the Clothin API."}</p>
                  {booksError ? (
                    <Button
                      type="button"
                      className="mt-4"
                      onClick={() => {
                        setBooksError("");
                        openBooks().then(() => setReady(true)).catch((caught: unknown) => setBooksError(messageOf(caught)));
                      }}
                    >
                      Retry
                    </Button>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
      <CommandMenu />
      <Toaster />
    </div>
  );
}
