import { useEffect, useState } from 'react';
import api from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate, formatPrice } from '../../utils/formatters';

export default function AdminEnrollmentsPaymentsPage({ mode = 'enrollments' }) {
  const [items, setItems] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (mode === 'payments') {
      api
        .get('/admin/payments')
        .then((res) => {
          setItems(res.data.data.payments || []);
          setTotalRevenue(res.data.data.totalRevenue || 0);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      api
        .get('/admin/enrollments?limit=50')
        .then((res) => setItems(res.data.data || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [mode]);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            {mode === 'payments' ? 'Payments & Transactions' : 'Course Enrollments'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'payments'
              ? `Total verified revenue: ${formatPrice(totalRevenue)}`
              : 'All student enrollments across the platform.'}
          </p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Course</th>
                <th className="px-5 py-3">
                  {mode === 'payments' ? 'Amount' : 'Progress'}
                </th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    No records found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{item.student?.name}</p>
                      <p className="text-xs text-slate-500">{item.student?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{item.course?.title}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {mode === 'payments'
                        ? formatPrice(item.amount)
                        : `${item.progress || 0}%`}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusBadgeVariant(item.status)} className="capitalize">
                        {item.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(item.paidAt || item.enrolledAt || item.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

