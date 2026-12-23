"use client";

import { usePathname } from "next/navigation";
import { GuardedLink } from "@/components/erp/guarded-link";
import { breadcrumbs } from "@/lib/nav";

export function Breadcrumb() {
  const pathname = usePathname();
  const crumbs = breadcrumbs(pathname);
  return (
    <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-2 text-micro text-muted-foreground">
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;
        return (
          <span key={crumb.href + crumb.label} className="flex items-center gap-1">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {last ? (
              <span className="text-foreground">{crumb.label}</span>
            ) : (
              <GuardedLink href={crumb.href} className="hover:text-primary">
                {crumb.label}
              </GuardedLink>
            )}
          </span>
        );
      })}
    </nav>
  );
}
