"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { confirmLeave } from "@/components/erp/unsaved-guard";
import { cn } from "@/lib/utils";

export function GuardedLink({
  href,
  className,
  children,
  title,
  "aria-label": ariaLabel,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  title?: string;
  "aria-label"?: string;
}) {
  return (
    <Link
      href={href}
      title={title}
      aria-label={ariaLabel}
      className={cn(className)}
      onClick={(event) => {
        if (!confirmLeave()) event.preventDefault();
      }}
    >
      {children}
    </Link>
  );
}
