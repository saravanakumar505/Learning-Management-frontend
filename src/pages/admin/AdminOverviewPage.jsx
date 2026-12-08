import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  UserCheck,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import {
  ZentraOverviewHeader,
  ZentraColumnsCard,
  ZentraVolumeCard,
} from '../../components/dashboard/ZentraAnalytics';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate, formatPrice } from '../../utils/formatters';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const stats = data?.stats || {};
  const totalCoursesSafe = Math.max(stats.totalCourses || 0, 1);
  const totalUsersSafe = Math.max(stats.totalUsers || 0, 1);
  const publishedPct = Math.round(((stats.publishedCourses || 0) / totalCoursesSafe) * 100);
  const studentsPct = Math.round(((stats.totalStudents || 0) / totalUsersSafe) * 100);
  const pendingTotal =
    (stats.pendingCourses || 0) +
    (stats.pendingCertificates || 0) +
    (stats.pendingTrainerApps || 0);

  const metricColumns = [
    {
      label: 'Total Users',
      value: stats.totalUsers || 0,
      rawValue: stats.totalUsers || 0,
      tooltipText: `${stats.totalStudents || 0} students · ${stats.totalTrainers || 0} trainers`,
    },
    {
      label: 'Total Courses',
      value: stats.totalCourses || 0,
      rawValue: stats.totalCourses || 0,
      tooltipText: `${stats.publishedCourses || 0} published · ${stats.pendingCourses || 0} pending`,
    },
    {
      label: 'Published Courses',
      value: stats.publishedCourses || 0,
      rawValue: stats.publishedCourses || 0,
      tooltipText: `${stats.publishedCourses || 0} live · ${publishedPct}% approval rate`,
    },
    {
      label: 'Enrollments',
      value: stats.totalEnrollments || 0,
      rawValue: stats.totalEnrollments || 0,
      tooltipText: `${stats.totalEnrollments || 0} active & completed seats`,
    },
    {
      label: 'Pending Queue',
      value: pendingTotal,
      rawValue: pendingTotal,
      tooltipText: `${stats.pendingCourses || 0} courses · ${stats.pendingCertificates || 0} certs · ${stats.pendingTrainerApps || 0} apps`,
    },
  ];

  return (
    <div className="space-y-6">
      <ZentraOverviewHeader
        title="Overview"
        subtitle="Real-time overview of users, courses, certificate approvals, enrollments, and revenue."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/admin/certificates"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              Certificates ({stats.pendingCertificates || 0})
            </Link>
            <Link
              to="/admin/approvals"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#181B20] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
            >
              Pending Courses ({stats.pendingCourses || 0})
            </Link>
            <Link
              to="/admin/trainers"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300"
            >
              Trainer Apps ({stats.pendingTrainerApps || 0})
            </Link>
          </div>
        }
      />

      {/* Zentra Asymmetric Hero Analytics Grid (8 / 4 Columns) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ZentraColumnsCard
            title="Platform Metrics"
            columns={metricColumns}
            actionTo="/admin/reports"
            actionTitle="View reports"
            quickLinks={[
              { to: '/admin/users', label: 'Manage Users' },
              { to: '/admin/approvals', label: 'Course Approvals' },
              { to: '/admin/payments', label: 'Payments' },
              { to: '/admin/reports', label: 'Reports' },
            ]}
          />
        </div>

        <div className="lg:col-span-4">
          <ZentraVolumeCard
            title="Gross Revenue"
            heroValue={formatPrice(stats.totalRevenue || 0)}
            heroSubtitle="Verified paid transactions"
            bars={[
              {
                label: 'Published Courses',
                valueText: `${stats.publishedCourses || 0} / ${stats.totalCourses || 0}`,
                percent: publishedPct,
                tone: 'green',
              },
              {
                label: 'Student Share',
                valueText: `${stats.totalStudents || 0} / ${stats.totalUsers || 0}`,
                percent: studentsPct,
                tone: 'blue',
              },
              {
                label: 'Pending Approvals',
                valueText: `${pendingTotal} item(s)`,
                percent: Math.min(100, pendingTotal * 20),
                tone: 'amber',
              },
            ]}
          />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="zentra-card p-5 sm:p-6 lg:col-span-7">
          <div className="mb-5 flex items-center gap-2">
            <TrendingUp className="h-4.5 w-4.5 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">
              Platform Growth (Last 6 Months)
            </h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.growthData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#2563eb' }}
                  name="New Users"
                />
                <Line
                  type="monotone"
                  dataKey="enrollments"
                  stroke="#22c55e"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#22c55e' }}
                  name="Enrollments"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="zentra-card p-5 sm:p-6 lg:col-span-5">
          <h3 className="mb-5 text-base font-semibold text-slate-900">
            Courses by Category
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data?.categoryDistribution || []}
                layout="vertical"
                margin={{ left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={95}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                  }}
                />
                <Bar dataKey="courses" fill="#2563eb" radius={[0, 8, 8, 0]} name="Courses" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Tables */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="zentra-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <UserCheck className="h-4.5 w-4.5 text-blue-600" />
              Recent Registrations
            </h3>
            <Link
              to="/admin/users"
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-900 hover:text-slate-900"
            >
              Manage users
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {(data?.recentRegistrations || []).map((u) => (
              <li
                key={u._id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">{u.email}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="brand" className="capitalize">
                    {u.role}
                  </Badge>
                  <Badge variant={statusBadgeVariant(u.status)} className="capitalize">
                    {u.status}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="zentra-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Clock className="h-4.5 w-4.5 text-emerald-600" />
              Recent Enrollments
            </h3>
            <Link
              to="/admin/enrollments"
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-900 hover:text-slate-900"
            >
              View all
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {(data?.recentEnrollments || []).map((e) => (
              <li
                key={e._id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {e.student?.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">{e.course?.title}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-400">
                  {formatDate(e.enrolledAt)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
