
import { AlertTriangle, CheckCircle2 } from "lucide-react";

export default function IncidentAnalytics({ summary }) {
  const total = summary?.total_incidents ?? 0;
  const resolved = summary?.resolved_incidents ?? 0;
  const unresolved = Math.max(total - resolved, 0);

  const resolutionPercentage =
    total > 0 ? (resolved / total) * 100 : 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-3">
          <AlertTriangle className="text-red-400" size={22} />
          <p className="text-sm text-slate-400">Total Incidents</p>
        </div>

        <h3 className="mt-4 text-3xl font-bold text-white">
          {total}
        </h3>

        <p className="mt-2 text-xs text-slate-500">
          {unresolved} not yet resolved
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="text-emerald-400" size={22} />
          <p className="text-sm text-slate-400">Resolved Incidents</p>
        </div>

        <h3 className="mt-4 text-3xl font-bold text-emerald-400">
          {resolved}
        </h3>

        <p className="mt-2 text-xs text-slate-500">
          {resolutionPercentage.toFixed(2)}% resolution rate
        </p>
      </div>
    </div>
  );
}
