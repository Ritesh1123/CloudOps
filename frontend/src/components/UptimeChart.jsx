
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const uptime =
    payload.find((item) => item.dataKey === "uptime_percentage")?.value ?? 0;

  const downtime =
    payload.find((item) => item.dataKey === "downtime_percentage")?.value ?? 0;

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950 p-4 shadow-2xl">
      <p className="mb-3 font-semibold text-white">{label}</p>

      <p className="mb-2 text-sm text-emerald-400">
        Uptime: {Number(uptime).toFixed(2)}%
      </p>

      <p className="text-sm text-red-400">
        Downtime: {Number(downtime).toFixed(2)}%
      </p>
    </div>
  );
}

export default function UptimeChart({ services = [] }) {
  const data = services.map((service) => ({
    service_name: service.service_name,
    uptime_percentage: Number(service.uptime_percentage ?? 0),
    downtime_percentage: Number(service.downtime_percentage ?? 0),
  }));

  return (
    <div className="w-full">
      {data.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-slate-400">
          No service analytics available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(280, data.length * 75)}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 10, right: 25, left: 25, bottom: 10 }}
            barSize={22}
          >
            <CartesianGrid
              stroke="#334155"
              strokeDasharray="3 3"
              horizontal={false}
            />

            <XAxis
              type="number"
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              stroke="#94a3b8"
            />

            <YAxis
              type="category"
              dataKey="service_name"
              width={130}
              tick={{ fill: "#cbd5e1", fontSize: 11 }}
              stroke="#64748b"
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(148,163,184,0.08)" }}
            />

            <Legend
              verticalAlign="bottom"
              iconType="circle"
              wrapperStyle={{ color: "#cbd5e1", paddingTop: 15 }}
            />

            <Bar
              dataKey="uptime_percentage"
              name="Uptime"
              stackId="reliability"
              fill="#10b981"
              radius={[5, 0, 0, 5]}
              animationDuration={1000}
            />

            <Bar
              dataKey="downtime_percentage"
              name="Downtime"
              stackId="reliability"
              fill="#ef4444"
              radius={[0, 5, 5, 0]}
              animationDuration={1000}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
