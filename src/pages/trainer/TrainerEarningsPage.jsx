import { useEffect, useState } from 'react';
import { IndianRupee, Receipt } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import StatCard from '../../components/dashboard/StatCard';
import Badge from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate, formatPrice } from '../../utils/formatters';

export default function TrainerEarningsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/trainer/earnings')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Earnings & Payouts</h2>
        <p className="mt-1 text-sm text-slate-500">
          Verified revenue generated from paid course enrollments.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="Total Revenue"
          value={formatPrice(data?.totalRevenue || 0)}
          subtext="All verified Razorpay transactions"
          icon={IndianRupee}
          tone="emerald"
        />
        <StatCard
          label="Paid Enrollments"
          value={data?.transactionCount || 0}
          subtext="Completed purchases"
          icon={Receipt}
          tone="brand"
        />
      </div>

      {data?.monthlyRevenue?.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-4 text-base font-bold text-slate-900">Monthly Revenue</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#059669"
                  fill="#d1fae5"
                  name="Revenue (INR)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">Transaction History</h3>
        </div>
        {data?.payments?.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No paid transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.payments?.map((p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {p.student?.name}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{p.course?.title}</td>
                    <td className="px-5 py-3.5 font-bold text-emerald-700">
                      {formatPrice(p.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="emerald">Paid</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(p.paidAt || p.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

