
export default function AnalyticsStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "text-cyan-400",
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>

          <h2 className={`mt-3 text-3xl font-bold ${color}`}>
            {value}
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            {subtitle}
          </p>
        </div>

        {Icon && (
          <div className={`rounded-lg bg-slate-800 p-3 ${color}`}>
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  );
}
