import type { RowData } from "@tanstack/react-table";

declare module "@tanstack/react-table" {
  // TValue is required so this augmentation matches TanStack's declaration.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    label?: string;
    align?: "left" | "right";
    exportValue?: (row: TData) => string | number;
  }
}
