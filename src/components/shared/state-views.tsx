import type { ReactNode } from "react";
import { CircleAlert, Inbox, Lock, RotateCw, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StateViewProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: LucideIcon;
}

function StateShell({ title, description, action, icon: Icon, iconClassName }: StateViewProps & { iconClassName: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
      {Icon && (
        <span className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${iconClassName}`}>
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Shown when a list, search or folder has no records. */
export function EmptyState({ icon = Inbox, title = "Nothing here yet", description, action }: Partial<StateViewProps>) {
  return (
    <StateShell
      icon={icon}
      title={title}
      description={description}
      action={action}
      iconClassName="bg-surface-muted text-muted"
    />
  );
}

/** Shown when data fails to load. Pass onRetry to show a retry button. */
export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this content. Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <StateShell
      icon={CircleAlert}
      title={title}
      description={description}
      iconClassName="bg-danger-soft text-danger"
      action={
        onRetry ? (
          <Button variant="outline" size="sm" icon={<RotateCw className="h-3.5 w-3.5" aria-hidden="true" />} onClick={onRetry}>
            Try again
          </Button>
        ) : undefined
      }
    />
  );
}

/** Shown when the current role cannot view a page or record (e.g. officer opening an unassigned case). */
export function RestrictedAccess({
  title = "Access restricted",
  description = "You don't have permission to view this. Country Processing Officers can only see applications and documents assigned to them.",
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <StateShell
      icon={Lock}
      title={title}
      description={description}
      action={action}
      iconClassName="bg-warning-soft text-warning"
    />
  );
}
