import type { HTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/cn";
import type { BadgeTone } from "./badge";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

export function Card({ padded = true, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn("rounded-xl border border-border bg-surface shadow-card", padded && "p-5", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function CardHeader({ title, description, action, className }: CardHeaderProps) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export interface KpiCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  tone?: BadgeTone;
  delta?: { value: string; trend: "up" | "down" | "flat" };
  hint?: string;
}

const iconTones: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-secondary",
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
};

const trendStyles = {
  up: { text: "text-success", Icon: TrendingUp },
  down: { text: "text-danger", Icon: TrendingDown },
  flat: { text: "text-muted", Icon: Minus },
} as const;

export function KpiCard({ label, value, icon: Icon, tone = "primary", delta, hint }: KpiCardProps) {
  const trend = delta ? trendStyles[delta.trend] : null;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {Icon && (
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", iconTones[tone])}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      {(delta || hint) && (
        <div className="flex items-center gap-2 text-xs">
          {delta && trend && (
            <span className={cn("inline-flex items-center gap-1 font-medium", trend.text)}>
              <trend.Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {delta.value}
            </span>
          )}
          {hint && <span className="text-muted">{hint}</span>}
        </div>
      )}
    </Card>
  );
}
