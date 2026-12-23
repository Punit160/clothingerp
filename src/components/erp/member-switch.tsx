"use client";

import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { branchKey, initials, useMember } from "@/hooks/use-member";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

export function MemberSwitch({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const member = useMember();
  const setMemberCode = useUiStore((state) => state.setMemberCode);
  const setBranchId = useUiStore((state) => state.setBranchId);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = useMemo(() => {
    const rows = (needle
      ? member.people.filter((row) => `${row.values.name} ${row.values.code} ${row.values.role} ${row.values.branch}`.toLowerCase().includes(needle))
      : [...member.people].sort((a, b) => a.values.name.localeCompare(b.values.name))
    );
    return rows.slice(0, 8);
  }, [member.people, needle]);

  const pick = (code: string, branch: string) => {
    setMemberCode(code);
    setBranchId(branchKey(branch));
    setQuery("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-4">
        <DialogTitle>Sign in as a team member</DialogTitle>
        <p className="mt-1 text-erp text-muted-foreground">{member.people.length} people can work in this company. Search a name or employee code.</p>
        <input
          autoFocus
          value={query}
          placeholder="Name, code or role"
          aria-label="Find a team member"
          className="mt-3 h-control w-full rounded-md border border-input bg-card px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onChange={(event) => setQuery(event.target.value)}
        />
        <ul className="mt-3 max-h-80 overflow-auto">
          {shown.length === 0 ? <li className="px-2 py-3 text-muted-foreground">No one matches.</li> : null}
          {shown.map((row) => {
            const active = row.values.code === member.code;
            return (
              <li key={row.id}>
                <button type="button" className={cn("flex h-row w-full items-center gap-3 rounded-md px-2 text-left hover:bg-muted", active && "bg-primary-soft")} onClick={() => pick(row.values.code, row.values.branch)}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-micro font-semibold text-primary-foreground">{initials(row.values.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{row.values.name}</span>
                    <span className="block truncate text-micro text-muted-foreground">{row.values.code} · {row.values.role}</span>
                  </span>
                  <span className="shrink-0 text-micro text-muted-foreground">{row.values.branch}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
