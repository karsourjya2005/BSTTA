"use client";

import * as React from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ColumnDef<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

export interface RichDataTableProps<T extends { id: string }> {
  rows: T[];
  columns: ColumnDef<T>[];
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  extraActions?: (row: T) => React.ReactNode;
  emptyMessage?: string;
}

export function RichDataTable<T extends { id: string }>({
  rows,
  columns,
  searchPlaceholder = "Search...",
  searchFilter,
  onEdit,
  onDelete,
  extraActions,
  emptyMessage = "Nothing added yet.",
}: RichDataTableProps<T>) {
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !searchFilter) return rows;
    return rows.filter((row) => searchFilter(row, q));
  }, [rows, query, searchFilter]);

  const hasActions = Boolean(onEdit || onDelete || extraActions);
  const [primaryCol, ...secondaryCols] = columns;

  return (
    <div className="space-y-3 md:space-y-0 md:overflow-hidden md:rounded-3xl md:border md:border-slate-200/80 md:bg-white md:shadow-2xs">
      {/* Search Bar */}
      {searchFilter && (
        <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-2xs md:rounded-none md:border-0 md:border-b md:border-slate-100 md:bg-[#F5F7FA]/60 md:px-5 md:py-3.5 md:shadow-none">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 w-full rounded-full border border-slate-200 bg-[#F5F7FA]/70 pl-10 pr-4 text-base text-[#0D1526] placeholder:text-slate-400 focus:border-[#3B82F6] focus:bg-white focus:outline-none sm:text-sm md:bg-white"
            />
          </div>
          <span className="shrink-0 rounded-full bg-[#F5F7FA] px-2.5 py-1 text-[11px] font-semibold text-slate-600 tabular-nums md:bg-transparent md:px-0 md:text-xs md:text-slate-500">
            {filtered.length} {filtered.length === 1 ? "item" : "items"}
          </span>
        </div>
      )}

      {/* Mobile Native-Feel Card List (Zero Horizontal Scroll) */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white px-5 py-10 text-center text-sm text-slate-500">
            {emptyMessage}
          </div>
        ) : (
          filtered.map((row) => (
            <div
              key={row.id}
              className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xs"
            >
              {/* Primary Content */}
              {primaryCol && (
                <div className="text-sm leading-snug">
                  {primaryCol.render(row)}
                </div>
              )}

              {/* Secondary Metadata Grid */}
              {secondaryCols.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-2xl bg-[#F5F7FA] p-3">
                  {secondaryCols.map((col) => (
                    <div key={col.key} className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        {col.header}
                      </p>
                      <div className="mt-0.5 text-xs text-slate-700">
                        {col.render(row)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Thumb-Friendly Bottom Action Strip */}
              {hasActions && (
                <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  {extraActions?.(row)}
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(row)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-[#0D1526] transition active:scale-95 hover:border-[#0D1526] hover:bg-[#F5F7FA] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#3B82F6]" />
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(row)}
                      aria-label="Delete item"
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-red-200/80 bg-red-50/70 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition active:scale-95 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Tablet / Desktop Clean Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
          <thead className="bg-[#F8FAFC] text-xs font-medium text-slate-500">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={cn("px-5 py-3.5", col.className)}>
                  {col.header}
                </th>
              ))}
              {hasActions && <th className="px-5 py-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (hasActions ? 1 : 0)}
                  className="px-5 py-12 text-center text-sm text-slate-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="transition hover:bg-[#F5F7FA]/60">
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn("px-5 py-3.5 align-middle", col.className)}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                  {hasActions && (
                    <td className="px-5 py-3.5 text-right align-middle">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {extraActions?.(row)}
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(row)}
                            title="Edit"
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0D1526] transition hover:border-[#0D1526] hover:bg-[#F5F7FA] cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(row)}
                            title="Delete"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
