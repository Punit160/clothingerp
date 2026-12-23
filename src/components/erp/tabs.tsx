import { cn } from "@/lib/utils";

export function Tabs({ tabs, value, onChange }: { tabs: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="tablist" className="flex gap-2 rounded-lg border border-border bg-card px-4 shadow-soft">
      {tabs.map((tab) => {
        const selected = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn("h-row border-b-2 px-3", selected ? "border-primary text-primary" : "border-transparent text-muted-foreground")}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
