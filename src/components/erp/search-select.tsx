"use client";

import { useEffect, useMemo, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { controlClass } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type SelectOption = { value: string; label: string; hint?: string };

export function SearchSelect({
  id,
  value,
  options,
  placeholder,
  onChange,
  autoFocus,
  disabled,
  marker,
}: {
  id?: string;
  value: string;
  options: SelectOption[];
  placeholder: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
  disabled?: boolean;
  marker?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const selected = options.find((option) => option.value === value);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return options
      .filter((option) => `${option.label} ${option.hint ?? ""}`.toLowerCase().includes(needle))
      .slice(0, 40);
  }, [options, query]);

  useEffect(() => setHighlight(0), [query, open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
        id={id}
        type="button"
        disabled={disabled}
        autoFocus={autoFocus}
        data-grn-cell={marker}
        aria-label={selected?.label ?? placeholder}
        className={cn(controlClass, "truncate text-left")}
      >
          {selected ? selected.label : <span className="text-muted-foreground">{placeholder}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent>
        <input
          autoFocus
          value={query}
          placeholder="Search"
          className={cn(controlClass, "mb-1")}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setHighlight((index) => Math.min(index + 1, filtered.length - 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setHighlight((index) => Math.max(index - 1, 0));
            } else if (event.key === "Enter") {
              event.preventDefault();
              const option = filtered[highlight];
              if (!option) return;
              onChange(option.value);
              setOpen(false);
              setQuery("");
            }
          }}
        />
        <ul className="max-h-64 overflow-auto">
          {filtered.length === 0 ? <li className="px-2 py-2 text-muted-foreground">No matches</li> : null}
          {filtered.map((option, index) => (
            <li key={option.value}>
              <button
                type="button"
                className={cn("flex h-row w-full items-center justify-between gap-2 rounded-sm px-2 text-left", index === highlight && "bg-primary/10")}
                onMouseEnter={() => setHighlight(index)}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                  setQuery("");
                }}
              >
                <span className="truncate">{option.label}</span>
                {option.hint ? <span className="shrink-0 text-micro text-muted-foreground">{option.hint}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
