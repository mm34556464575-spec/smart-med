import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  variant?: "default" | "primary" | "success" | "warning" | "danger";
  hint?: string;
}

const variantStyles = {
  default: "bg-card",
  primary: "bg-card border-primary/20",
  success: "bg-card border-success/20",
  warning: "bg-card border-warning/20",
  danger: "bg-card border-destructive/20",
};

const iconStyles = {
  default: "bg-muted text-muted-foreground",
  primary: "gradient-primary text-white shadow-glow",
  success: "gradient-success text-white",
  warning: "bg-warning text-warning-foreground",
  danger: "gradient-danger text-white",
};

export const StatCard = ({ label, value, icon: Icon, variant = "default", hint }: StatCardProps) => {
  return (
    <Card className={cn("transition-smooth hover:shadow-elegant", variantStyles[variant])}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide truncate">
              {label}
            </p>
            <p className="text-3xl font-bold mt-2 text-foreground">{value}</p>
            {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
          </div>
          <div className={cn("h-11 w-11 rounded-xl flex items-center justify-center shrink-0", iconStyles[variant])}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
