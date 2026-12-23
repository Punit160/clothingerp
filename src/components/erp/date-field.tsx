"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { formatDate, parseDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export function DateField({
  id,
  value,
  onChange,
  onInvalid,
  autoFocus,
  name = "Date",
  disabled,
  className,
}: {
  id?: string;
  value: string;
  onChange: (iso: string) => void;
  onInvalid?: () => void;
  autoFocus?: boolean;
  name?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [text, setText] = useState(() => formatDate(value));

  useEffect(() => {
    if (!value) {
      setText("");
      return;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) setText(formatDate(value));
  }, [value]);

  return (
    <Input
      id={id}
      autoFocus={autoFocus}
      inputMode="numeric"
      placeholder="DD/MM/YYYY"
      aria-label={name}
      disabled={disabled}
      value={text}
      className={cn("w-full", className)}
      onChange={(event) => {
        const next = event.target.value;
        setText(next);
        if (next.trim() === "") onChange("");
        const iso = parseDate(next);
        if (iso) onChange(iso);
      }}
      onBlur={() => {
        if (text.trim() === "") {
          onChange("");
          return;
        }
        if (!parseDate(text)) onInvalid?.();
      }}
    />
  );
}
