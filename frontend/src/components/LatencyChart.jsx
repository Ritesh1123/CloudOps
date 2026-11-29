import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function LatencyChart({ checks }) {
  const data = [...checks]
    .reverse()
    .filter((check) => check.latency_ms != null)
    .map((check) => ({
      time: new Date(check.checked_at).toLocaleTimeString(),
      latency: Number(check.latency_ms),
      service: check.service_name,
    }));

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
      <h2 className="font-semibold text-white">Recent Response Latency</h2>

      <div className="mt-5 h-64">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No latency data available yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #334155",
                  color: "#fff",
                }}
              />
              <Line
                type="monotone"
                dataKey="latency"
                stroke="#38bdf8"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <p className="mt-2 text-xs text-slate-500">
        Latency in milliseconds, across recent checks.
      </p>
    </div>
  );
}