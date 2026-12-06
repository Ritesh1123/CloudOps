
import { X, ShieldCheck } from "lucide-react";

export default function AuditLogDetails({ log, onClose }) {
  if (!log) return null;

  const fields = [
    ["Audit ID", log.id],
    ["User ID", log.user_id ?? "SYSTEM"],
    ["Action", log.action],
    ["Resource Type", log.resource_type],
    ["Resource ID", log.resource_id ?? "N/A"],
    ["Description", log.description],
    ["IP Address", log.ip_address ?? "Not available"],
    [
      "Timestamp",
      log.created_at
        ? new Date(log.created_at).toLocaleString()
        : "N/A",
    ],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-xl rounded-xl border border-slate-700 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 p-5">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-blue-400" size={22} />
            <div>
              <h2 className="font-semibold text-white">
                Audit Record Details
              </h2>
              <p className="text-xs text-slate-500">
                Record #{log.id}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-md p-2 text-slate-400 hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {fields.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-1 gap-1 sm:grid-cols-3"
            >
              <span className="text-sm text-slate-500">
                {label}
              </span>

              <span className="break-words text-sm text-slate-200 sm:col-span-2">
                {String(value)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-end border-t border-slate-800 p-4">
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
