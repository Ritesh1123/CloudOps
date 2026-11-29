function StatusBadge({ status }) {
  const isUp = status === "UP";

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        isUp
          ? "bg-green-500/10 text-green-400"
          : "bg-red-500/10 text-red-400"
      }`}
    >
      {status}
    </span>
  );
}

export default function ServiceTable({ services }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900">
      <div className="border-b border-slate-700 p-5">
        <h2 className="font-semibold text-white">Service Health</h2>
        <p className="mt-1 text-sm text-slate-400">
          Current status of monitored services
        </p>
      </div>

      <table className="w-full text-left text-sm">
        <thead className="text-slate-400">
          <tr>
            <th className="p-4">Service</th>
            <th className="p-4">Environment</th>
            <th className="p-4">Status</th>
            <th className="p-4">Last Checked</th>
          </tr>
        </thead>

        <tbody>
          {services.map((service) => (
            <tr key={service.id} className="border-t border-slate-800">
              <td className="p-4 font-medium text-white">
                {service.name}
              </td>

              <td className="p-4 text-slate-300">
                {service.environment}
              </td>

              <td className="p-4">
                <StatusBadge status={service.current_status} />
              </td>

              <td className="p-4 text-slate-400">
                {service.last_checked_at
                  ? new Date(service.last_checked_at).toLocaleString()
                  : "Not checked yet"}
              </td>
            </tr>
          ))}

          {services.length === 0 && (
            <tr>
              <td colSpan="4" className="p-6 text-center text-slate-400">
                No monitored services found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}