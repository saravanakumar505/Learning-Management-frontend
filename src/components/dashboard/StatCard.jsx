export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'brand',
}) {
  const tones = {
    brand: {
      icon: 'bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-md shadow-brand-500/25',
      bar: 'from-brand-500 to-indigo-500',
      glow: 'bg-brand-500/10',
    },
    emerald: {
      icon: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25',
      bar: 'from-emerald-500 to-teal-500',
      glow: 'bg-emerald-500/10',
    },
    amber: {
      icon: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25',
      bar: 'from-amber-400 to-orange-500',
      glow: 'bg-amber-500/10',
    },
    sky: {
      icon: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/25',
      bar: 'from-sky-400 to-blue-500',
      glow: 'bg-sky-500/10',
    },
    rose: {
      icon: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/25',
      bar: 'from-rose-500 to-pink-500',
      glow: 'bg-rose-500/10',
    },
  };

  const t = tones[tone] || tones.brand;

  return (
    <div className="card group relative overflow-hidden p-5 hover:-translate-y-0.5 hover:shadow-elevated">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${t.bar} opacity-85`} />
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full ${t.glow} blur-2xl transition group-hover:scale-125`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums truncate">
            {value}
          </p>
          {subtext && (
            <p className="mt-1 text-xs font-medium text-slate-500 truncate">{subtext}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105 ${t.icon}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
