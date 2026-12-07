export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="card relative flex flex-col items-center justify-center overflow-hidden px-6 py-14 text-center">
      <div className="pointer-events-none absolute h-32 w-32 rounded-full bg-brand-100/60 blur-3xl" />
      {Icon && (
        <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-indigo-100/80 text-brand-600 ring-1 ring-inset ring-brand-200/70 shadow-xs">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="relative text-base font-extrabold text-slate-900">{title}</h3>
      {description && (
        <p className="relative mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      )}
      {action && <div className="relative mt-6">{action}</div>}
    </div>
  );
}
