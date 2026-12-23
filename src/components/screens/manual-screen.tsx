"use client";

import { useMemo, useState } from "react";
import { FormSection } from "@/components/erp/form-section";
import { GuardedLink } from "@/components/erp/guarded-link";
import { PageHeader } from "@/components/erp/page-header";
import { Input } from "@/components/ui/input";
import { MANUAL_START, type ManualBlock, type ManualSection } from "@/lib/manual";
import { MANUAL_BOOKS } from "@/lib/manual-books";
import { MANUAL_CLOSE } from "@/lib/manual-close";
import { MANUAL_FLOOR } from "@/lib/manual-floor";
import { MANUAL_HOUSE } from "@/lib/manual-house";
import { MANUAL_MASTERS } from "@/lib/manual-masters";
import { MANUAL_OPS } from "@/lib/manual-ops";
import { cn } from "@/lib/utils";

const SECTIONS: ManualSection[] = [...MANUAL_START, ...MANUAL_MASTERS, ...MANUAL_OPS, ...MANUAL_FLOOR, ...MANUAL_BOOKS, ...MANUAL_HOUSE, ...MANUAL_CLOSE];

function haystack(section: ManualSection) {
  return `${section.title} ${section.menu ?? ""} ${section.blocks.map((block) => block.kind === "p" ? block.text : block.kind === "table" ? block.rows.flat().join(" ") : block.items.join(" ")).join(" ")}`.toLowerCase();
}

function Block({ block }: { block: ManualBlock }) {
  if (block.kind === "p") return <p className="text-erp text-foreground">{block.text}</p>;
  if (block.kind === "ul") return <ul className="list-disc space-y-1 pl-5 text-erp text-foreground">{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
  if (block.kind === "ol") return <ol className="list-decimal space-y-1 pl-5 text-erp text-foreground">{block.items.map((item) => <li key={item}>{item}</li>)}</ol>;
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full">
        <thead className="bg-primary text-primary-foreground">
          <tr>{block.headers.map((header) => <th key={header} className="border-r border-primary-foreground/15 px-4 py-2 text-left font-semibold uppercase">{header || " "}</th>)}</tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row.join("|")} className="border-b border-border even:bg-muted/70">
              {row.map((cell) => <td key={cell} className="h-row border-r border-border px-4">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ManualScreen() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(SECTIONS[0].id);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? SECTIONS.filter((section) => haystack(section).includes(needle)) : SECTIONS;
  }, [query]);
  const current = visible.find((section) => section.id === active) ?? visible[0];

  return (
    <div className="flex h-full min-h-0 flex-col gap-6 overflow-hidden bg-background p-6">
      <PageHeader inset title="User manual" description="Step-by-step guide to every desk, for trading and manufacturing" />
      <div className="grid min-h-0 flex-1 gap-6 overflow-hidden lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col gap-3 overflow-hidden rounded-lg border border-border bg-card p-4 shadow-soft">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the manual" aria-label="Search the manual" />
          <nav className="page-scroll min-h-0 flex-1 space-y-1 overflow-auto">
            {visible.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActive(section.id)}
                className={cn("flex h-control w-full items-center rounded-md px-3 text-left text-erp", current?.id === section.id ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted")}
              >
                <span className="truncate">{section.title}</span>
              </button>
            ))}
          </nav>
          <GuardedLink href="/help" className="text-erp font-medium text-primary hover:underline">Contact support →</GuardedLink>
        </aside>
        <div className="page-scroll min-h-0 space-y-6 overflow-auto overscroll-contain">
          {current ? (
            <FormSection title={current.title}>
              {current.menu ? <p className="mb-4 text-label font-medium uppercase text-muted-foreground">{current.menu}</p> : null}
              <div className="space-y-4">
                {current.blocks.map((block, index) => <Block key={`${current.id}-${index}`} block={block} />)}
              </div>
            </FormSection>
          ) : (
            <FormSection title="No matches">
              <p className="text-erp text-muted-foreground">No section matches that search.</p>
            </FormSection>
          )}
        </div>
      </div>
    </div>
  );
}
