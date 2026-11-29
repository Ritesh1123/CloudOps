export default function StatCard({ title, value, icon, description }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className="text-slate-300">{icon}</div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-white">
        {value ?? 0}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}