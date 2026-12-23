"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { confirmLeave } from "@/components/erp/unsaved-guard";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { controlClass } from "@/components/ui/input";
import { useMember } from "@/hooks/use-member";
import { canOpen } from "@/lib/access";
import { NAV, QUICK_ACTIONS } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

export function CommandMenu() {
  const open = useUiStore((state) => state.commandOpen);
  const setOpen = useUiStore((state) => state.setCommandOpen);
  const router = useRouter();
  const member = useMember();
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);

  const items = useMemo(() => {
    const actions = QUICK_ACTIONS.filter((item) => canOpen(member.role, item.href)).map((item) => ({ ...item, group: "Create" }));
    const jumps = NAV.flatMap((group) => group.items.filter((item) => canOpen(member.role, item.href)).map((item) => ({ href: item.href, label: item.label, group: group.label })));
    const needle = query.trim().toLowerCase();
    return [...actions, ...jumps].filter((item) => `${item.label} ${item.group}`.toLowerCase().includes(needle));
  }, [query, member.role]);

  useEffect(() => setHighlight(0), [query, open]);
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const go = (href: string) => {
    if (!confirmLeave()) return;
    setOpen(false);
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="p-2">
        <DialogTitle className="sr-only">Search or jump</DialogTitle>
        <input
          autoFocus
          value={query}
          placeholder="Jump to a screen or create a document"
          className={controlClass}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setHighlight((index) => Math.min(index + 1, items.length - 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setHighlight((index) => Math.max(index - 1, 0));
            } else if (event.key === "Enter" && items[highlight]) {
              event.preventDefault();
              go(items[highlight].href);
            }
          }}
        />
        <ul className="mt-2 max-h-64 overflow-auto">
          {items.length === 0 ? <li className="px-2 py-2 text-muted-foreground">No matches</li> : null}
          {items.map((item, index) => (
            <li key={item.href + item.label}>
              <button
                type="button"
                className={cn("flex h-row w-full items-center justify-between rounded-sm px-2 text-left", index === highlight && "bg-primary/10")}
                onMouseEnter={() => setHighlight(index)}
                onClick={() => go(item.href)}
              >
                <span>{item.label}</span>
                <span className="text-micro text-muted-foreground">{item.group}</span>
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
