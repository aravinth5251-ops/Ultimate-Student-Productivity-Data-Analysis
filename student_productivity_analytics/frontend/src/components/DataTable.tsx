import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { api } from "../api";
import type { RowRecord } from "../types";

interface DataTableProps {
  datasetMode?: "original" | "current";
  title?: string;
  refreshTrigger?: number;
  staticRows?: RowRecord[];
  staticColumns?: string[];
}

export const DataTable: React.FC<DataTableProps> = ({
  datasetMode = "current",
  title = "Dataset Preview",
  refreshTrigger = 0,
  staticRows,
  staticColumns,
}) => {
  const [rows, setRows] = useState<RowRecord[]>(staticRows || []);
  const [columns, setColumns] = useState<string[]>(staticColumns || []);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(staticRows?.length || 0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (staticRows) {
      setRows(staticRows);
      setColumns(staticColumns || (staticRows[0] ? Object.keys(staticRows[0]) : []));
      setTotal(staticRows.length);
      setTotalPages(Math.max(1, Math.ceil(staticRows.length / pageSize)));
      return;
    }

    let cancelled = false;
    setLoading(true);
    api
      .getRows(datasetMode, page, pageSize, search)
      .then((res) => {
        if (cancelled) return;
        setRows(res.rows);
        setColumns(res.columns);
        setTotal(res.total);
        setTotalPages(res.total_pages);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [datasetMode, page, pageSize, search, refreshTrigger, staticRows, staticColumns]);

  const displayedRows = staticRows
    ? rows
        .filter((r) =>
          !search.trim()
            ? true
            : Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(search.trim().toLowerCase()))
        )
        .slice((page - 1) * pageSize, page * pageSize)
    : rows;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div>
          <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          <p className="text-xs text-slate-500">
            Showing {displayedRows.length} of {total.toLocaleString()} records &bull; {columns.length} columns
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search records..."
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
          <select
            value={pageSize}
            onChange={(e) => {
              setPage(1);
              setPageSize(Number(e.target.value));
            }}
            className="text-xs border border-slate-300 rounded-lg px-2 py-1.5 bg-white"
          >
            <option value={10}>10 rows</option>
            <option value={25}>25 rows</option>
            <option value={50}>50 rows</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[380px]">
        <table className="w-full text-xs text-left border-collapse">
          <thead className="bg-slate-100 text-slate-700 sticky top-0 z-10 border-b border-slate-200">
            <tr>
              {columns.map((c) => (
                <th key={c} className="px-3 py-2.5 font-semibold whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="px-4 py-8 text-center text-slate-500">
                  Loading records...
                </td>
              </tr>
            ) : displayedRows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="px-4 py-8 text-center text-slate-500">
                  No matching records found.
                </td>
              </tr>
            ) : (
              displayedRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-blue-50/40 transition-colors">
                  {columns.map((c) => (
                    <td key={c} className="px-3 py-2 whitespace-nowrap font-mono text-[11px] text-slate-700">
                      {row[c] === null || row[c] === undefined ? (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-semibold">NULL</span>
                      ) : (
                        String(row[c])
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-2.5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs text-slate-600">
        <span>
          Page <strong>{page}</strong> of <strong>{totalPages}</strong>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> Prev
          </button>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40"
          >
            Next <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
