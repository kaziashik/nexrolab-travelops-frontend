import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
}

export function Input({ label, error, hint, leftIcon, className, id, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const message = error ?? hint;
  const messageId = `${inputId}-message`;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            "h-10 w-full rounded-lg border bg-surface px-3 text-sm text-foreground outline-none transition-colors",
            "placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted",
            leftIcon && "pl-10",
            error ? "border-danger" : "border-border-strong",
            className,
          )}
          {...props}
        />
      </div>
      {message && (
        <p id={messageId} className={cn("mt-1.5 text-xs", error ? "text-danger" : "text-muted")}>
          {message}
        </p>
      )}
    </div>
  );
}

export function SearchInput(props: Omit<InputProps, "leftIcon" | "type">) {
  return (
    <Input
      type="search"
      placeholder="Search..."
      leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
      {...props}
    />
  );
}
