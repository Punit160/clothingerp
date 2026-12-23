"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function RowActions({
  onEdit,
  onDuplicate,
  onDelete,
  extra,
}: {
  onEdit?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  extra?: { label: string; onSelect: () => void };
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Row actions" onClick={(event) => event.stopPropagation()}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
        {onEdit ? <DropdownMenuItem onSelect={onEdit}>Edit</DropdownMenuItem> : null}
        {onDuplicate ? <DropdownMenuItem onSelect={onDuplicate}>Duplicate</DropdownMenuItem> : null}
        {extra ? <DropdownMenuItem onSelect={extra.onSelect}>{extra.label}</DropdownMenuItem> : null}
        {onDelete ? (
          <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={onDelete}>
            Delete
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
