
import {
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
} from "lucide-react";

const cards = [
  {
    label: "Total Incidents",
    key: "total",
    icon: Activity,
    color: "text-sky-400",
  },
  {
    label: "Open",
    key: "open",
    icon: AlertCircle,
    color: "text-red-400",
  },
  {
    label: "In Progress",
    key: "progress",
    icon: Clock,
    color: "text-amber-400",
  },
  {
    label: "Resolved",
    key: "resolved",
    icon: CheckCircle,
    color: "text-emerald-400",
  },
];

export default function IncidentStats({ incidents = [] }) {
  const stats = {
    total: incidents.length,
    open: incidents.filter(
      (item) => item.status === "OPEN"
    ).length,
    progress: incidents.filter(
      (item) => item.status === "IN_PROGRESS"
    ).length,
    resolved: incidents.filter(
      (item) => item.status === "RESOLVED"
    ).length,
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, key, icon: Icon, color }) => (
        <div
          key={key}
          className="rounded-xl border border-slate-800 bg-slate-900 p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">{label}</p>
            <Icon size={20} className={color} />
          </div>

          <h2 className="mt-4 text-3xl font-bold text-white">
            {stats[key]}
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            Incident records
          </p>
        </div>
      ))}
    </div>
  );
}
