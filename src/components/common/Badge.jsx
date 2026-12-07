const VARIANTS = {
  brand: 'bg-brand-50/90 text-brand-700 ring-brand-200/80',
  slate: 'bg-slate-100/90 text-slate-700 ring-slate-200/90',
  emerald: 'bg-emerald-50/90 text-emerald-700 ring-emerald-200/80',
  amber: 'bg-amber-50/90 text-amber-800 ring-amber-200/80',
  rose: 'bg-rose-50/90 text-rose-700 ring-rose-200/80',
  sky: 'bg-sky-50/90 text-sky-700 ring-sky-200/80',
};

export default function Badge({ children, variant = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ring-1 ring-inset ${
        VARIANTS[variant] || VARIANTS.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}

export const statusBadgeVariant = (status) => {
  switch (status) {
    case 'published':
    case 'active':
    case 'approved':
    case 'completed':
    case 'paid':
    case 'evaluated':
      return 'emerald';
    case 'pending':
    case 'submitted':
      return 'amber';
    case 'rejected':
    case 'suspended':
    case 'failed':
      return 'rose';
    case 'draft':
    default:
      return 'slate';
  }
};
