
import { Eye } from "lucide-react";

const severityStyles = {
  LOW: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  MEDIUM: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  HIGH: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  CRITICAL: "bg-red-500/10 text-red-400 border-red-500/20",
};

const statusStyles = {
  OPEN: "text-red-400",
  ACKNOWLEDGED: "text-amber-400",
  IN_PROGRESS: "text-sky-400",
  RESOLVED: "text-emerald-400",
};

export default function IncidentTable({
  incidents = [],
  onView,
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
      <table className="w-full min-w-[850px] text-left">
        <thead className="border-b border-slate-800 bg-slate-950/70">
          <tr className="text-xs uppercase text-slate-400">
            <th className="px-5 py-4">Incident</th>
            <th className="px-5 py-4">Service ID</th>
            <th className="px-5 py-4">Severity</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Created</th>
            <th className="px-5 py-4">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-800">
          {incidents.length === 0 ? (
            <tr>
              <td
                colSpan="6"
                className="px-5 py-12 text-center text-sm text-slate-500"
              >
                No incidents found.
              </td>
            </tr>
          ) : (
            incidents.map((incident) => (
              <tr
                key={incident.id}
                className="text-sm hover:bg-slate-800/40"
              >
                <td className="px-5 py-4">
                  <p className="font-semibold text-white">
                    {incident.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    ID: {incident.id}
                  </p>
                </td>

                <td className="px-5 py-4 text-slate-400">
                  {incident.service_id}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs ${
                      severityStyles[incident.severity] ||
                      severityStyles.LOW
                    }`}
                  >
                    {incident.severity}
                  </span>
                </td>

                <td
                  className={`px-5 py-4 text-xs font-semibold ${
                    statusStyles[incident.status] ||
                    "text-slate-400"
                  }`}
                >
                  {incident.status}
                </td>

                <td className="px-5 py-4 text-xs text-slate-400">
                  {incident.opened_at
                    ? new Date(incident.opened_at).toLocaleString()
                    : "—"}
                </td>

                <td className="px-5 py-4">
                  <button
                    onClick={() => onView(incident)}
                    className="rounded-lg p-2 text-sky-400 hover:bg-sky-500/10"
                    title="View incident"
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
