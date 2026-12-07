import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Star,
  TrendingUp,
  PlusCircle,
  IndianRupee,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import StatCard from '../../components/dashboard/StatCard';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate, formatPrice } from '../../utils/formatters';

export default function TrainerOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/trainer/dashboard')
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
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              Instructor Studio
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Trainer Overview
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Monitor your course enrollments, student progress, ratings, and earnings.
            </p>
          </div>
          <Link
            to="/trainer/courses/new"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-brand-50 sm:self-auto"
          >
            <PlusCircle className="h-4 w-4 text-brand-600" /> Create New Course
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Courses"
          value={stats.totalCourses || 0}
          subtext={`${stats.publishedCourses || 0} published · ${stats.draftCourses || 0} draft`}
          icon={BookOpen}
          tone="brand"
        />
        <StatCard
          label="Total Students"
          value={stats.totalStudents || 0}
          subtext={`${stats.totalEnrollments || 0} total enrollments`}
          icon={Users}
          tone="sky"
        />
        <StatCard
          label="Average Rating"
          value={Number(stats.averageRating || 0).toFixed(1)}
          subtext="Across all reviews"
          icon={Star}
          tone="amber"
        />
        <StatCard
          label="Completion Rate"
          value={`${stats.completionRate || 0}%`}
          subtext="Students finishing courses"
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          label="Total Earnings"
          value={formatPrice(stats.totalRevenue || 0)}
          subtext="Verified paid enrollments"
          icon={IndianRupee}
          tone="emerald"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-7">
          <h3 className="mb-4 text-base font-bold text-slate-900">
            Course Performance (Enrollments & Avg Progress)
          </h3>
          {data?.coursePerformance?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.coursePerformance} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="enrollments" fill="#4f46e5" radius={[6, 6, 0, 0]} name="Enrollments" />
                  <Bar dataKey="avgProgress" fill="#10b981" radius={[6, 6, 0, 0]} name="Avg Progress %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-slate-500">
              Create and publish courses to track performance charts.
            </p>
          )}
        </div>

        <div className="card p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Recent Enrollments</h3>
            <Link
              to="/trainer/students"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View all
            </Link>
          </div>
          {data?.recentEnrollments?.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {data.recentEnrollments.map((enr) => (
                <li key={enr._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {enr.student?.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{enr.course?.title}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-brand-600">{enr.progress || 0}%</p>
                    <p className="text-[11px] text-slate-400">{formatDate(enr.enrolledAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">No enrollments yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

