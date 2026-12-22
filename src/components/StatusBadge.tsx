import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldAlert,
} from "lucide-react";
import { VerificationOutcome } from "@/lib/types";

const CONFIG: Record<
  VerificationOutcome,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  VALID: {
    label: "VALID",
    className: "border-[#b5dfc8] bg-[#eaf7f0] text-[#115e38]",
    icon: CheckCircle2,
  },
  REVOKED: {
    label: "REVOKED",
    className: "border-[#f1c0c0] bg-[#fdf0f0] text-[#8d1d1d]",
    icon: ShieldAlert,
  },
  EXPIRED: {
    label: "EXPIRED",
    className: "border-[#edd39b] bg-[#fef7e4] text-[#784b00]",
    icon: Clock,
  },
  NOT_FOUND: {
    label: "NOT FOUND",
    className: "border-border-subtle bg-surface-muted text-ink-muted",
    icon: HelpCircle,
  },
  TAMPERED: {
    label: "INTEGRITY FAILED",
    className: "border-[#f1b5b5] bg-[#fceaea] text-[#7f1313]",
    icon: AlertTriangle,
  },
};

export function StatusBadge({
  status,
  size = "md",
}: {
  status: VerificationOutcome;
  size?: "sm" | "md";
}) {
  const { label, className, icon: Icon } = CONFIG[status];
  const sizeClass =
    size === "sm"
      ? "px-2.5 py-0.5 text-[11px] gap-1"
      : "px-3.5 py-1.5 text-xs gap-1.5";
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-bold tracking-wide ${className} ${sizeClass}`}
    >
      <Icon className={iconClass} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
