import { cn } from "@/lib/utils";
import type { HiveStatus } from "@/services/types";

const styles: Record<HiveStatus, string> = {
  healthy: "bg-success/15 text-success",
  attention: "bg-warning/20 text-accent-foreground",
  critical: "bg-destructive/15 text-destructive",
  inactive: "bg-muted text-muted-foreground",
};
const labels: Record<HiveStatus, string> = { healthy: "Healthy", attention: "Needs attention", critical: "Critical", inactive: "Inactive" };

export function StatusBadge({ status, className }: { status: HiveStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", styles[status], className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {labels[status]}
    </span>
  );
}
