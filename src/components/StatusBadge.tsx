import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  active: "status-active",
  inactive: "status-inactive",
  pending: "status-pending",
  completed: "status-completed",
  cancelled: "status-cancelled",
  processing: "status-completed",
  draft: "status-inactive",
  new: "status-pending",
  quoted: "status-completed",
  accepted: "status-active",
  rejected: "status-cancelled",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("status-badge capitalize", statusStyles[status] || "status-inactive")}>
      {status}
    </span>
  );
}
