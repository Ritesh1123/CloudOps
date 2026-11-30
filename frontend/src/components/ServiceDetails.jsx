
function Detail({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-all text-sm text-slate-200">
        {value ?? "Not available"}
      </p>
    </div>
  );
}

export default function ServiceDetails({ service, onClose }) {
  if (!service) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-950 p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Service Details
            </h2>
            <p className="text-sm text-slate-500">
              {service.name}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Detail label="Service ID" value={service.id} />
          <Detail label="Name" value={service.name} />
          <Detail label="Environment" value={service.environment} />
          <Detail label="Health URL" value={service.health_url} />
          <Detail
            label="Current Status"
            value={service.current_status}
          />
          <Detail
            label="Check Interval"
            value={`${service.check_interval_seconds} seconds`}
          />
          <Detail
            label="Timeout"
            value={`${service.timeout_seconds} seconds`}
          />
          <Detail
            label="Consecutive Failures"
            value={service.consecutive_failures}
          />
          <Detail
            label="Last Checked"
            value={
              service.last_checked_at
                ? new Date(service.last_checked_at).toLocaleString()
                : "Never"
            }
          />
          <Detail
            label="Active"
            value={service.is_active ? "Yes" : "No"}
          />
        </div>
      </div>
    </div>
  );
}
