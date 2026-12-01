
import { Clock } from "lucide-react";

export default function IncidentTimeline({ history = [] }) {
  if (!history.length) {
    return (
      <p className="py-4 text-sm text-slate-500">
        No status history available.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {history.map((item, index) => (
        <div key={item.id ?? index} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500/10 text-sky-400">
              <Clock size={15} />
            </div>

            {index !== history.length - 1 && (
              <div className="mt-2 h-8 w-px bg-slate-700" />
            )}
          </div>

          <div className="min-w-0 flex-1 pb-2">
            <p className="text-sm font-medium text-white">
              {item.old_status || "Created"}{" "}
              <span className="text-slate-500">→</span>{" "}
              {item.new_status}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              User ID: {item.user_id ?? "System"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {item.changed_at
                ? new Date(item.changed_at).toLocaleString()
                : "—"}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
