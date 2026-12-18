import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TableColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  /** Hide this column in the mobile card view (e.g. secondary details). */
  hideOnMobile?: boolean;
}

export interface DataTableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyState?: ReactNode;
  className?: string;
}

/**
 * Desktop/tablet (md+): standard table with horizontal scroll as a fallback.
 * Mobile (<md): each row becomes a card. The first column is the card title.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  emptyState,
  className,
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div className={cn("rounded-xl border border-border bg-surface", className)}>
        {emptyState ?? (
          <p className="p-8 text-center text-sm text-muted">No records found.</p>
        )}
      </div>
    );
  }

  const [titleColumn, ...detailColumns] = columns;

  return (
    <div className={className}>
      {/* Desktop & tablet table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={cn("px-4 py-3 font-semibold", column.className)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn("transition-colors", onRowClick && "cursor-pointer hover:bg-surface-muted")}
              >
                {columns.map((column) => (
                  <td key={column.key} className={cn("px-4 py-3 align-middle text-foreground", column.className)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => {
          const interactive = Boolean(onRowClick);
          return (
            <li
              key={rowKey(row)}
              role={interactive ? "button" : undefined}
              tabIndex={interactive ? 0 : undefined}
              onClick={interactive ? () => onRowClick?.(row) : undefined}
              onKeyDown={
                interactive
                  ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onRowClick?.(row);
                      }
                    }
                  : undefined
              }
              className={cn(
                "rounded-xl border border-border bg-surface p-4 shadow-card",
                interactive && "cursor-pointer transition-colors hover:bg-surface-muted",
              )}
            >
              <div className="mb-3 font-medium text-foreground">{titleColumn.cell(row)}</div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {detailColumns
                  .filter((column) => !column.hideOnMobile)
                  .map((column) => (
                    <div key={column.key} className="min-w-0">
                      <dt className="text-xs text-muted">{column.header}</dt>
                      <dd className="truncate text-foreground">{column.cell(row)}</dd>
                    </div>
                  ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
