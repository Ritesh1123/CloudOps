
export default function ServiceAnalyticsTable({ services = [] }) {
  const getUptimeStyle = (uptime) => {
    if (uptime >= 95) {
      return "text-emerald-400 bg-emerald-500/10";
    }

    if (uptime >= 80) {
      return "text-yellow-400 bg-yellow-500/10";
    }

    return "text-red-400 bg-red-500/10";
  };

  return (
    <div className="overflow-x-auto">
      {services.length === 0 ? (
        <div className="py-10 text-center text-slate-500">
          No service analytics available.
        </div>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-4">Service</th>
              <th className="px-4 py-4">Total Checks</th>
              <th className="px-4 py-4">Successful</th>
              <th className="px-4 py-4">Failed</th>
              <th className="px-4 py-4">Uptime</th>
              <th className="px-4 py-4">Latency</th>
              <th className="px-4 py-4">Incidents</th>
            </tr>
          </thead>

          <tbody>
            {services.map((service) => (
              <tr
                key={service.service_id}
                className="border-b border-slate-800/70 hover:bg-slate-800/40"
              >
                <td className="px-4 py-4 font-semibold text-white">
                  {service.service_name}
                </td>

                <td className="px-4 py-4 text-slate-300">
                  {service.total_checks}
                </td>

                <td className="px-4 py-4 text-emerald-400">
                  {service.successful_checks}
                </td>

                <td className="px-4 py-4 text-red-400">
                  {service.failed_checks}
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-semibold ${getUptimeStyle(
                      service.uptime_percentage
                    )}`}
                  >
                    {Number(service.uptime_percentage).toFixed(2)}%
                  </span>
                </td>

                <td className="px-4 py-4 text-cyan-400">
                  {Number(service.average_latency_ms).toFixed(2)} ms
                </td>

                <td className="px-4 py-4 text-slate-300">
                  {service.total_incidents}
                  <span className="ml-1 text-xs text-slate-500">
                    ({service.resolved_incidents} resolved)
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
