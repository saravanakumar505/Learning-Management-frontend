import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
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
import {
  ZentraOverviewHeader,
  ZentraColumnsCard,
  ZentraVolumeCard,
} from '../../components/dashboard/ZentraAnalytics';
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
  const totalCoursesSafe = Math.max(stats.totalCourses || 0, 1);
  const publishedPct = Math.round(((stats.publishedCourses || 0) / totalCoursesSafe) * 100);
  const ratingPct = Math.round((Number(stats.averageRating || 0) / 5) * 100);

  const metricColumns = [
    {
      label: 'Total Courses',
      value: stats.totalCourses || 0,
      rawValue: stats.totalCourses || 0,
      tooltipText: `${stats.publishedCourses || 0} published · ${stats.draftCourses || 0} draft`,
    },
    {
      label: 'Published',
      value: stats.publishedCourses || 0,
      rawValue: stats.publishedCourses || 0,
      tooltipText: `${publishedPct}% of courses live in catalog`,
    },
    {
      label: 'Students',
      value: stats.totalStudents || 0,
      rawValue: stats.totalStudents || 0,
      tooltipText: `${stats.totalStudents || 0} unique learners taught`,
    },
    {
      label: 'Enrollments',
      value: stats.totalEnrollments || 0,
      rawValue: stats.totalEnrollments || 0,
      tooltipText: `${stats.totalEnrollments || 0} total course enrollments`,
    },
    {
      label: 'Avg Rating',
      value: Number(stats.averageRating || 0).toFixed(1),
      rawValue: Math.round(Number(stats.averageRating || 0) * 10),
      tooltipText: `${Number(stats.averageRating || 0).toFixed(1)} / 5.0 average student rating`,
    },
  ];

  return (
    <div className="space-y-6">
      <ZentraOverviewHeader
        title="Overview"
        subtitle="Monitor your course enrollments, student progress, ratings, and earnings."
        actions={
          <Link
            to="/trainer/courses/new"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#181B20] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Create Course
          </Link>
        }
      />

      {/* Zentra Asymmetric Hero Analytics Grid (8 / 4 Columns) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ZentraColumnsCard
            title="Instructor Metrics"
            columns={metricColumns}
            actionTo="/trainer/courses"
            actionTitle="Manage courses"
            quickLinks={[
              { to: '/trainer/courses', label: 'My Courses' },
              { to: '/trainer/students', label: 'Students' },
              { to: '/trainer/assignments', label: 'Assignments' },
              { to: '/trainer/earnings', label: 'Earnings' },
            ]}
          />
        </div>

        <div className="lg:col-span-4">
          <ZentraVolumeCard
            title="Total Earnings"
            heroValue={formatPrice(stats.totalRevenue || 0)}
            heroSubtitle="Verified paid course enrollments"
            bars={[
              {
                label: 'Completion Rate',
                valueText: `${stats.completionRate || 0}%`,
                percent: stats.completionRate || 0,
                tone: 'green',
              },
              {
                label: 'Published Courses',
                valueText: `${stats.publishedCourses || 0} / ${stats.totalCourses || 0}`,
                percent: publishedPct,
                tone: 'blue',
              },
              {
                label: 'Average Rating',
                valueText: `${Number(stats.averageRating || 0).toFixed(1)} / 5.0`,
                percent: ratingPct,
                tone: 'amber',
              },
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="zentra-card p-5 sm:p-6 lg:col-span-7">
          <h3 className="mb-5 text-base font-semibold text-slate-900">
            Course Performance (Enrollments &amp; Avg Progress)
          </h3>
          {data?.coursePerformance?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.coursePerformance}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                    }}
                  />
                  <Bar dataKey="enrollments" fill="#2563eb" radius={[8, 8, 0, 0]} name="Enrollments" />
                  <Bar dataKey="avgProgress" fill="#22c55e" radius={[8, 8, 0, 0]} name="Avg Progress %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-slate-400">
              Create and publish courses to track performance charts.
            </p>
          )}
        </div>

        <div className="zentra-card p-5 sm:p-6 lg:col-span-5">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Recent Enrollments</h3>
            <Link
              to="/trainer/students"
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-900 hover:text-slate-900"
            >
              View all
            </Link>
          </div>
          {data?.recentEnrollments?.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {data.recentEnrollments.map((enr) => (
                <li
                  key={enr._id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {enr.student?.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{enr.course?.title}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-blue-600">{enr.progress || 0}%</p>
                    <p className="text-[11px] text-slate-400">{formatDate(enr.enrolledAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-slate-400">No enrollments yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
