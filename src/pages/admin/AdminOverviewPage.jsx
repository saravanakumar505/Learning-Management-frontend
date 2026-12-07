import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BookOpen,
  Clock,
  IndianRupee,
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
import StatCard from '../../components/dashboard/StatCard';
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

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6 text-white shadow-lg sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              Executive Operations
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Admin Control Center
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Real-time overview of users, courses, certificate approvals, enrollments, and revenue.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/certificates"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
            >
              Certificate Requests ({stats.pendingCertificates || 0})
            </Link>
            <Link
              to="/admin/approvals"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900 shadow-sm transition hover:bg-brand-50"
            >
              Pending Courses ({stats.pendingCourses || 0})
            </Link>
            <Link
              to="/admin/trainers"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white ring-1 ring-inset ring-white/15 transition hover:bg-white/15"
            >
              Trainer Apps ({stats.pendingTrainerApps || 0})
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Users"
          value={stats.totalUsers || 0}
          subtext={`${stats.totalStudents || 0} students · ${stats.totalTrainers || 0} trainers`}
          icon={Users}
          tone="brand"
        />
        <StatCard
          label="Total Courses"
          value={stats.totalCourses || 0}
          subtext={`${stats.publishedCourses || 0} published · ${stats.pendingCourses || 0} pending`}
          icon={BookOpen}
          tone="sky"
        />
        <StatCard
          label="Total Enrollments"
          value={stats.totalEnrollments || 0}
          subtext="Active & completed seats"
          icon={GraduationCap}
          tone="emerald"
        />
        <StatCard
          label="Platform Revenue"
          value={formatPrice(stats.totalRevenue || 0)}
          subtext="Verified paid transactions"
          icon={IndianRupee}
          tone="amber"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4.5 w-4.5 text-brand-600" />
            <h3 className="text-base font-bold text-slate-900">
              Platform Growth (Last 6 Months)
            </h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.growthData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  name="New Users"
                />
                <Line
                  type="monotone"
                  dataKey="enrollments"
                  stroke="#059669"
                  strokeWidth={2.5}
                  name="Enrollments"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 lg:col-span-5">
          <h3 className="mb-4 text-base font-bold text-slate-900">
            Courses by Category
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.categoryDistribution || []} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={95} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="courses" fill="#4f46e5" radius={[0, 6, 6, 0]} name="Courses" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="h-4.5 w-4.5 text-brand-600" />
              Recent Registrations
            </h3>
            <Link to="/admin/users" className="text-xs font-semibold text-brand-600">
              Manage users
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {(data?.recentRegistrations || []).map((u) => (
              <li key={u._id} className="flex items-center justify-between gap-3 py-3 text-sm">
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

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="h-4.5 w-4.5 text-emerald-600" />
              Recent Enrollments
            </h3>
            <Link to="/admin/enrollments" className="text-xs font-semibold text-brand-600">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {(data?.recentEnrollments || []).map((e) => (
              <li key={e._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {e.student?.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">{e.course?.title}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-400">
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

