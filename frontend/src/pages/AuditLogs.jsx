
import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FileSearch,
} from "lucide-react";

import { getAuditLogs } from "../api/auditLogs";
import AuditLogTable from "../components/AuditLogTable";
import AuditLogDetails from "../components/AuditLogDetails";

const PAGE_SIZE = 20;

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAuditLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAuditLogs(page, PAGE_SIZE);

      setLogs(response.items || []);
      setTotal(response.total || 0);
    } catch (err) {
      const message = err.response?.data?.detail;

      if (err.response?.status === 403) {
        setError("You do not have permission to view audit logs.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else {
        setError(
          typeof message === "string"
            ? message
            : "Unable to load audit logs. Check the backend API."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadAuditLogs();
  }, [loadAuditLogs]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white md:p-8">
      {/* HEADER */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/10 p-3">
            <ShieldCheck className="text-blue-400" size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              Audit Logs
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Track user activities and system operations.
            </p>
          </div>
        </div>

        <button
          onClick={loadAuditLogs}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-900 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Total Audit Records
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            {total}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Records on This Page
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            {logs.length}
          </h2>
        </div>
      </div>

      {/* TABLE CONTAINER */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold">
              Activity History
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing the newest records first.
            </p>
          </div>

          <FileSearch className="text-slate-500" size={22} />
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400">
            Loading audit records...
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400">
            {error}
            <button
              onClick={loadAuditLogs}
              className="ml-3 underline"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <AuditLogTable
              logs={logs}
              onView={setSelectedLog}
            />

            {/* PAGINATION */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-400">
                Page {page} of {totalPages} · {total} records
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => setPage((current) => current - 1)}
                  disabled={page <= 1 || loading}
                  className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  onClick={() => setPage((current) => current + 1)}
                  disabled={page >= totalPages || loading}
                  className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* DETAILS MODAL */}
      {selectedLog && (
        <AuditLogDetails
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </div>
  );
}
