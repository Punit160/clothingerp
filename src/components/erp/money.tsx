import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Money({ value, className }: { value: number; className?: string }) {
  return <span className={cn("tabular-nums", value < 0 && "text-destructive", className)}>{formatINR(value)}</span>;
}
