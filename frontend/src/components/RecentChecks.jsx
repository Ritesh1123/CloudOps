export default function RecentChecks({ checks }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
      <h2 className="font-semibold text-white">Recent Health Checks</h2>

      <div className="mt-4 space-y-4">
        {checks.map((check, index) => (
          <div
            key={`${check.service_id}-${check.checked_at}-${index}`}
            className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3"
          >
            <div>
              <p className="text-sm font-medium text-white">
                {check.service_name}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {new Date(check.checked_at).toLocaleString()}
              </p>
            </div>

            <div className="text-right">
              <p className={`text-sm ${
                check.status === "UP" ? "text-green-400" : "text-red-400"
              }`}>
                {check.status}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {check.latency_ms != null
                  ? `${check.latency_ms.toFixed(2)} ms`
                  : "N/A"}
              </p>
            </div>
          </div>
        ))}

        {checks.length === 0 && (
          <p className="text-sm text-slate-400">
            No health-check activity available.
          </p>
        )}
      </div>
    </div>
  );
}