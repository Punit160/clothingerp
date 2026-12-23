"use client";

import type { ReactNode } from "react";
import type { ColumnDef } from "@tanstack/react-table";

export function actionColumn<T>(render: (row: T) => ReactNode): ColumnDef<T, unknown> {
  return {
    id: "actions",
    enableHiding: false,
    enableSorting: false,
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
        {render(row.original)}
      </div>
    ),
  };
}
