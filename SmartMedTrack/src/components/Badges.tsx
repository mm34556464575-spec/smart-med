import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

type Status = "available" | "in_use" | "maintenance" | "broken";
type Risk = "safe" | "warning" | "critical";
type Severity = "info" | "warning" | "critical";

const statusStyles: Record<Status, string> = {
  available: "bg-success/10 text-success border-success/20",
  in_use: "bg-primary/10 text-primary border-primary/20",
  maintenance: "bg-warning/10 text-warning border-warning/20",
  broken: "bg-destructive/10 text-destructive border-destructive/20",
};

const riskStyles: Record<Risk, string> = {
  safe: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/20",
  critical: "bg-destructive/10 text-destructive border-destructive/20",
};

const severityStyles: Record<Severity, string> = {
  info: "bg-primary/10 text-primary border-primary/20",
  warning: "bg-warning/10 text-warning border-warning/20",
  critical: "bg-destructive/10 text-destructive border-destructive/20",
};

export const StatusBadge = ({ status }: { status: Status }) => {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
        statusStyles[status],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {t.status[status]}
    </span>
  );
};

export const RiskBadge = ({ risk }: { risk: Risk }) => {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        riskStyles[risk],
      )}
    >
      {t.risk[risk]}
    </span>
  );
};

export const SeverityBadge = ({ severity }: { severity: Severity }) => {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        severityStyles[severity],
      )}
    >
      {t.severity[severity]}
    </span>
  );
};
