import { ChevronDown, ChevronRight, CircleChevronLeft, CircleChevronRight } from "lucide-react";
import React, { useState } from "react";

export interface Column<T> {
  key: string;
  header: string;
  align?: "left" | "center" | "right";
  render?: (row: T) => React.ReactNode;
  mergeRows?: boolean;
}

interface TableProps<T> {
  fieldName: Column<T>[];
  data: T[];
  loading?: boolean;
  skeletonRows?: number;
  emptyText?: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  className?: string;
  dateNavigation?: boolean;
  onDateChange?: (date: string) => void;

  // Expandable row
  expandable?: boolean;
  expandedContent?: (row: T) => React.ReactNode;
  expandableKey?: (row: T) => string | number;
}

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

export function Table<T>({ fieldName, data, loading = false, skeletonRows = 6, emptyText = "No data found", title, subtitle, className = "", dateNavigation = false, onDateChange, expandable = false, expandedContent, expandableKey }: TableProps<T>) {

  // 2nd table
  const [expandedRow, setExpandedRow] = useState<string | number | null>(null);
 
  // #region 0) --> change date
    const pad = (n: number) => String(n).padStart(2, "0");
    const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const [date, setDate] = useState(toISO(new Date()));

    const goTo = (iso: string) => {
        if (!iso) return;
        setDate(iso);
        onDateChange?.(iso);
    };

    const addDays = (n: number) => {
        const d = new Date(date + "T00:00:00");
        d.setDate(d.getDate() + n);
        goTo(toISO(d));
    };
  // #endregion


  return (
    <div className={className}>
      
      {/* Label */}
      {(title || subtitle || dateNavigation) && (
          <div className="mb-4 px-1">

              <div className="flex flex-wrap items-center justify-between gap-4">

                  {title && (
                      <div className="inline-block">
                          <h2 className="text-xl font-bold tracking-tight text-title sm:text-2xl">
                              {title}
                          </h2>
                          <span aria-hidden="true" className="mt-1.5 block h-1 w-full rounded-full bg-secondary" />
                      </div>
                  )}

                  {dateNavigation && (
                      <div className="flex items-center gap-2">
                          <button onClick={() => addDays(-1)} aria-label="Previous day"
                              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-secondary text-white transition-all hover:-translate-x-1">
                              <CircleChevronLeft />
                          </button>

                          <input type="date" value={date} onChange={(e) => goTo(e.target.value)}
                              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900" />

                          <button onClick={() => addDays(1)} aria-label="Next day"
                              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-secondary text-white transition-all hover:translate-x-1">
                              <CircleChevronRight />
                          </button>
                      </div>
                  )}
              </div>

              {subtitle && (
                  <p className="mt-2 text-sm font-medium text-gray-500">{subtitle}</p>
              )}
          </div>
      )}

      {/* Table */}
      <div className="relative border border-gray-400 rounded-2xl overflow-hidden overflow-x-auto scrollbar-hide shadow-sm" aria-busy={loading}>
        <table className="w-full border-collapse bg-primary">
        
        <thead>
            <tr className="border-b border-gray-300 text-slate-200">
                {expandable && <th className="w-12"></th>}
                
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-title text-center whitespace-nowrap">
                    No.
                </th>

                {fieldName.map((col) => (
                    <th key={col.key} className={`px-6 py-3 text-xs font-bold uppercase tracking-wider text-title whitespace-nowrap ${alignClass[col.align ?? "left"]}`}>
                        {col.header}
                    </th>
                ))}
            </tr>
        </thead>

          <tbody className="bg-white">
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, i) => (
                <tr key={`sk-${i}`} className="border-b border-border last:border-0">
                  {expandable && <td className="px-4 py-4"></td>}
                  <td className="px-6 py-4">
                      <div className="h-3.5 w-6 mx-auto rounded-md bg-gray-200 animate-pulse" />
                  </td>
                  {fieldName.map((col, j) => (
                    <td key={col.key} className="px-6 py-4">
                      <div className={`h-3.5 rounded-md bg-gray-200 animate-pulse ${ col.align === "right" ? "ml-auto" : col.align === "center" ? "mx-auto" : ""}`}
                        style={{ width: `${55 + ((i * 7 + j * 13) % 40)}%` }}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={fieldName.length + (expandable ? 2 : 1)} className="py-4 text-center text-sm text-gray-400">
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((row, i) => {
                  const rowKey = expandableKey ? expandableKey(row) : i;
                  const isExpanded = expandedRow === rowKey;

                  return (
                      <React.Fragment key={rowKey}>
                        <>
                          {/* Main row */}
                          <tr
                              onClick={() => {
                                  if (expandable) {
                                      setExpandedRow(isExpanded ? null : rowKey);
                                  }
                              }}
                              className={`border-b border-gray-300 last:border-0 hover:bg-[#FDFBF8] transition-colors ${expandable ? "cursor-pointer" : ""}`}>
                              
                              {/* Index */}

                              {/* Expand / Collapse */}
                              {expandable && (
                                  <td onClick={(e) => { e.stopPropagation(); setExpandedRow(isExpanded ? null : rowKey)}} className="px-4 py-3 text-center text-title cursor-pointer">
                                      {isExpanded ? (
                                          <ChevronDown size={18} className="mx-auto" />
                                      ) : (
                                          <ChevronRight size={18} className="mx-auto" />
                                      )}
                                  </td>
                              )}
                              <td className="px-6 py-3 text-center text-title text-sm whitespace-nowrap">
                                  {i + 1}.
                              </td>
                              
                              {fieldName.map((col) => {
                                  if (col.mergeRows && i !== 0) return null;

                                  return (
                                      <td key={col.key} rowSpan={col.mergeRows ? data.length : undefined} className={`px-6 py-3 align-middle text-title text-sm whitespace-nowrap ${alignClass[col.align ?? "left"]} ${col.mergeRows ? "border-r border-border" : ""}`}>
                                          {col.render ? col.render(row) : (row as any)[col.key] ?? "—"}
                                      </td>
                                  );
                              })}
                          </tr>

                          {/* Expanded content */}
                          {expandable && (
                              <tr>
                                  <td colSpan={fieldName.length + 2} className="p-0">
                                      <div
                                          className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                                              isExpanded
                                                  ? "grid-rows-[1fr]"
                                                  : "grid-rows-[0fr]"
                                          }`}
                                      >
                                          <div className="overflow-hidden">
                                              <div className="bg-[#F7F3EC] pl-5 pr-5 pt-5 pb-5">
                                                  {expandedContent?.(row)}
                                              </div>
                                          </div>
                                      </div>
                                  </td>
                              </tr>
                          )}
                        </>
                      </React.Fragment>
                  );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Table;