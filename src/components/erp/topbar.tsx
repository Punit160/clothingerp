"use client";

import { Bell, Check, ChevronDown, LogOut, Moon, Search, Sun } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MemberSwitch } from "@/components/erp/member-switch";
import { initials, useMember } from "@/hooks/use-member";
import { canOpen } from "@/lib/access";
import { confirmLeave } from "@/components/erp/unsaved-guard";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { branches, financialYears, notifications } from "@/mocks/company";
import { cn } from "@/lib/utils";
import { useUiStore, type SidebarScheme } from "@/stores/ui-store";

export function Topbar() {
  const router = useRouter();
  const setCommandOpen = useUiStore((state) => state.setCommandOpen);
  const branchId = useUiStore((state) => state.branchId);
  const setBranchId = useUiStore((state) => state.setBranchId);
  const fy = useUiStore((state) => state.fy);
  const setFy = useUiStore((state) => state.setFy);
  const readNotes = useUiStore((state) => state.readNotes);
  const markNoteRead = useUiStore((state) => state.markNoteRead);
  const markAllNotesRead = useUiStore((state) => state.markAllNotesRead);
  const setTheme = useUiStore((state) => state.setTheme);
  const sidebarScheme = useUiStore((state) => state.sidebarScheme);
  const setSidebarScheme = useUiStore((state) => state.setSidebarScheme);
  const setSignedIn = useUiStore((state) => state.setSignedIn);
  const unread = notifications.filter((note) => !readNotes.includes(note.id)).length;
  const member = useMember();
  const [membersOpen, setMembersOpen] = useState(false);
  const branch = branches.find((item) => item.id === branchId)?.name ?? "Store";

  const openNote = (id: string, href: string) => {
    markNoteRead(id);
    if (!confirmLeave()) return;
    router.push(href);
  };

  return (
    <header className="relative flex h-topbar items-center justify-end gap-3 border-b border-border bg-card/80 px-6 backdrop-blur-md print:hidden">
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        className="absolute left-1/2 flex h-control w-[min(32rem,calc(100%-42rem))] min-w-0 -translate-x-1/2 items-center gap-2 rounded-lg border border-input bg-card/80 px-3 text-muted-foreground shadow-soft transition-colors duration-150 hover:bg-muted"
      >
        <Search className="shrink-0" />
        <span className="min-w-0 flex-1 truncate text-left">Search or jump</span>
        <kbd className="shrink-0 rounded-md border border-border bg-muted px-2 text-label font-medium text-muted-foreground">Ctrl K</kbd>
      </button>
      <div className="relative z-10 flex shrink-0 items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className="inline-flex h-control max-w-[220px] shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3 text-erp shadow-soft transition-colors duration-150 hover:bg-muted">
              <span className="h-2 w-2 shrink-0 rounded-full bg-success" />
              <span className="truncate">{branch}</span>
              <ChevronDown className="text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[var(--size-field)]">
            <p className="px-2 py-1 text-label font-medium uppercase text-muted-foreground">Store</p>
            {branches.map((item) => (
              <DropdownMenuItem key={item.id} onSelect={() => setBranchId(item.id)}>
                <span className="flex w-full items-center justify-between gap-2">
                  {item.name}
                  {item.id === branchId ? <Check className="text-primary" /> : null}
                </span>
              </DropdownMenuItem>
            ))}
            <p className="mt-1 px-2 py-1 text-label font-medium uppercase text-muted-foreground">Financial year</p>
            {financialYears.map((year) => (
              <DropdownMenuItem key={year} onSelect={() => setFy(year)}>
                <span className="flex w-full items-center justify-between gap-2">
                  FY {year}
                  {year === fy ? <Check className="text-primary" /> : null}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <button
          type="button"
          aria-label="Toggle color theme"
          onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
          className="flex h-control w-control shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
        >
          <Sun className="hidden dark:block" />
          <Moon className="dark:hidden" />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label={unread ? `${unread} unread notifications` : "Notifications"} className="relative flex h-control w-control shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground">
              <Bell />
              {unread > 0 ? (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground">
                  {unread}
                </span>
              ) : null}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[var(--size-popover)]">
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-label font-medium uppercase text-muted-foreground">Notifications</span>
              <button type="button" className="text-micro text-primary" onClick={() => markAllNotesRead(notifications.map((note) => note.id))}>
                Mark read
              </button>
            </div>
            {notifications.length === 0 ? <p className="px-2 py-3 text-erp text-muted-foreground">No notifications.</p> : null}
            {notifications.map((note) => (
              <DropdownMenuItem key={note.id} onSelect={() => openNote(note.id, note.href)} className={cn(!readNotes.includes(note.id) && "font-medium")}>
                <span className="flex flex-col">
                  <span>{note.title}</span>
                  <span className="text-micro font-normal text-muted-foreground">{note.body}</span>
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Account menu" className="flex h-control w-control shrink-0 items-center justify-center rounded-full bg-primary text-micro font-semibold text-primary-foreground shadow-soft">
              {initials(member.name)}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <div className="px-2 py-1">
              <p className="font-medium">{member.name}</p>
              <p className="text-micro text-muted-foreground">{member.role} · {member.department}</p>
            </div>
            <DropdownMenuItem onSelect={() => setMembersOpen(true)}>Switch member</DropdownMenuItem>
            {canOpen(member.role, "/settings/users") ? <DropdownMenuItem onSelect={() => { if (confirmLeave()) router.push("/settings/users"); }}>Users</DropdownMenuItem> : null}
            {canOpen(member.role, "/settings/preferences") ? <DropdownMenuItem onSelect={() => { if (confirmLeave()) router.push("/settings/preferences"); }}>Preferences</DropdownMenuItem> : null}
            <p className="px-2 py-1 text-label font-medium uppercase text-muted-foreground">Sidebar</p>
            {(["dark", "light"] as SidebarScheme[]).map((scheme) => (
              <DropdownMenuItem key={scheme} onSelect={() => setSidebarScheme(scheme)} className={cn(sidebarScheme === scheme && "text-primary")}>
                {scheme === "dark" ? "Slate" : "White"}
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem onSelect={() => { if (confirmLeave()) { setSignedIn(null); router.replace("/login"); } }}>
              <LogOut />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <MemberSwitch open={membersOpen} onOpenChange={setMembersOpen} />
      </div>
    </header>
  );
}
