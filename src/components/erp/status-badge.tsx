import { cn } from "@/lib/utils";

const success = "bg-success/15 text-success";
const warning = "bg-warning/15 text-warning";
const info = "bg-info/15 text-info";
const danger = "bg-destructive/15 text-destructive";
const quiet = "bg-muted text-muted-foreground";
const primary = "bg-primary/10 text-primary";

const tones: Record<string, string> = {
  posted: success,
  active: success,
  ok: success,
  paid: success,
  received: success,
  filed: success,
  approved: success,
  passed: success,
  generated: success,
  matched: success,
  picked: success,
  putaway: success,
  reserved: success,
  cleared: success,
  counted: success,
  claimed: success,
  recorded: success,
  done: success,
  won: success,
  invoiced: success,
  shipped: success,
  draft: warning,
  partial: warning,
  low: warning,
  hold: warning,
  reversed: warning,
  bounced: danger,
  returned: warning,
  sent: info,
  held: info,
  open: info,
  requested: info,
  pending: info,
  packed: info,
  planned: info,
  accrued: info,
  quoted: info,
  "in-progress": info,
  contained: info,
  applied: info,
  ready: info,
  new: info,
  extended: info,
  failed: danger,
  rejected: danger,
  out: danger,
  mismatch: danger,
  missing: danger,
  closed: quiet,
  cancelled: quiet,
  inactive: quiet,
  lost: quiet,
  disposed: quiet,
  locked: quiet,
  customer: primary,
  supplier: info,
  both: quiet,
};

export function statusLabel(value: string) {
  return value.replace(/-/g, " ");
}

export function StatusBadge({ value }: { value: string }) {
  const tone = tones[value] ?? quiet;
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-label font-medium capitalize", tone)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {statusLabel(value)}
    </span>
  );
}
