"use client";

import { useEffect, useState } from "react";
import { ChevronDown, PanelLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import { GuardedLink } from "@/components/erp/guarded-link";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { initials, useMember } from "@/hooks/use-member";
import { canOpen } from "@/lib/access";
import { company } from "@/mocks/company";
import { isActive, NAV, type NavGroup } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

const accent = "bg-primary text-primary-foreground shadow-[inset_3px_0_0_0_hsl(var(--primary-foreground))]";

function itemClass(active: boolean) {
  return cn(
    "flex h-control w-full items-center gap-3 rounded-full px-3 text-left transition-colors duration-150",
    active ? accent : "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground",
  );
}

function LogoMark() {
  return (
    <span className="grid h-9 w-9 shrink-0 grid-cols-2 gap-0.5 rounded-lg bg-primary p-1.5 shadow-soft">
      <span className="rounded-[2px] bg-primary-foreground" />
      <span className="rounded-[2px] bg-primary-foreground/50" />
      <span className="col-span-2 rounded-[2px] bg-primary-foreground/80" />
    </span>
  );
}

function RailButton({ group, pathname }: { group: NavGroup; pathname: string }) {
  const Icon = group.icon;
  const active = group.items.some((item) => isActive(pathname, item.href));
  const className = cn("flex h-control w-control items-center justify-center rounded-full transition-colors duration-150", active ? accent : "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground");
  const icon = <Icon />;

  if (group.items.length === 1 && !group.expand) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <GuardedLink href={group.items[0].href} aria-label={group.label} className={className}>
            {icon}
          </GuardedLink>
        </TooltipTrigger>
        <TooltipContent side="right">{group.label}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <button type="button" aria-label={group.label} className={className}>
              {icon}
            </button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="right">{group.label}</TooltipContent>
      </Tooltip>
      <PopoverContent side="right" className="w-[var(--size-field)]">
        <p className="px-3 py-1 text-label font-medium uppercase text-muted-foreground">{group.label}</p>
        {group.items.map((item) => {
          const activeItem = isActive(pathname, item.href);
          return (
            <GuardedLink key={item.href} href={item.href} className={cn("flex h-control items-center rounded-full px-3", activeItem ? accent : "text-foreground hover:bg-muted")}>
              <span className="truncate">{item.label}</span>
            </GuardedLink>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}

function GroupBlock({ group, pathname, open, onToggle }: { group: NavGroup; pathname: string; open: boolean; onToggle: () => void }) {
  const Icon = group.icon;
  const active = group.items.some((item) => isActive(pathname, item.href));

  if (group.items.length === 1 && !group.expand) {
    return (
      <GuardedLink href={group.items[0].href} className={itemClass(active)}>
        <Icon />
        <span className="truncate">{group.label}</span>
      </GuardedLink>
    );
  }

  return (
    <div>
      <button type="button" aria-expanded={open} onClick={onToggle} className={cn(itemClass(false), active && !open && "bg-sidebar-accent text-sidebar-foreground")}>
        <Icon />
        <span className={cn("min-w-0 flex-1 truncate", active && "font-medium text-sidebar-foreground")}>{group.label}</span>
        <ChevronDown className={cn("shrink-0 transition-transform duration-150", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="mt-0.5 flex flex-col gap-0.5">
          {group.items.map((item) => (
            <GuardedLink key={item.href} href={item.href} className={cn(itemClass(isActive(pathname, item.href)), "pl-11")}>
              <span className="truncate">{item.label}</span>
            </GuardedLink>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useUiStore((state) => state.collapsed);
  const toggle = useUiStore((state) => state.toggleCollapsed);
  const member = useMember();
  const nav = NAV
    .map((group) => ({ ...group, items: group.items.filter((item) => canOpen(member.role, item.href)) }))
    .filter((group) => group.items.length > 0);
  const activeGroup = NAV.find((group) => group.items.some((item) => isActive(pathname, item.href)))?.id ?? null;
  const [openId, setOpenId] = useState<string | null>(activeGroup);

  useEffect(() => {
    setOpenId(activeGroup);
  }, [pathname, activeGroup]);

  return (
    <TooltipProvider delayDuration={250}>
      <aside className={cn("relative flex h-full min-h-0 min-w-0 shrink-0 flex-col overflow-visible border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-300 ease-out print:hidden", collapsed ? "w-sidebar-collapsed" : "w-sidebar")}>
        <div className="flex h-full min-h-0 flex-col overflow-hidden">
          <div className={cn("flex h-topbar items-center gap-3 border-b border-sidebar-border", collapsed ? "justify-center px-0" : "px-5")}>
            <GuardedLink href="/dashboard" aria-label={company.tradeName} className="flex min-w-0 items-center gap-3">
              <LogoMark />
              <span className={cn("min-w-0 overflow-hidden whitespace-nowrap transition-opacity duration-200", collapsed ? "w-0 opacity-0" : "opacity-100")}>
                <span className="block truncate font-semibold text-sidebar-foreground">{company.tradeName}</span>
                <span className="block text-micro text-sidebar-muted">Retail ERP</span>
              </span>
            </GuardedLink>
          </div>
          <nav className={cn("nav-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden py-2", collapsed ? "flex flex-col items-center gap-1 px-0" : "flex flex-col gap-0.5 px-3")}>
            {collapsed
              ? nav.map((group) => <RailButton key={group.id} group={group} pathname={pathname} />)
              : nav.map((group) => (
                <GroupBlock
                  key={group.id}
                  group={group}
                  pathname={pathname}
                  open={openId === group.id}
                  onToggle={() => setOpenId((current) => (current === group.id ? null : group.id))}
                />
              ))}
          </nav>
          <div className={cn("shrink-0 border-t border-sidebar-border", collapsed ? "flex justify-center p-3" : "p-3")}>
            {collapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex h-control w-control items-center justify-center rounded-lg border border-sidebar-border bg-sidebar-accent">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-micro font-semibold text-primary-foreground">{initials(member.name)}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right">{member.name}</TooltipContent>
              </Tooltip>
            ) : (
              <div className="flex items-center gap-3 rounded-lg border border-sidebar-border bg-sidebar-accent px-3 py-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-micro font-semibold text-primary-foreground">{initials(member.name)}</span>
                <span className="min-w-0">
                  <span className="block truncate text-erp font-medium text-sidebar-foreground">{member.name}</span>
                  <span className="block truncate text-micro text-sidebar-muted">{member.role} · {member.branch}</span>
                </span>
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggle}
          className="absolute -right-3 top-5 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-soft transition-colors duration-150 hover:text-foreground"
        >
          <PanelLeft className={cn("transition-transform duration-300", collapsed && "rotate-180")} />
        </button>
      </aside>
    </TooltipProvider>
  );
}
