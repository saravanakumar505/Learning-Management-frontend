import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  PlayCircle,
  FileCheck2,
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
import { useAuth } from '../../context/AuthContext';
import {
  ZentraOverviewHeader,
  ZentraColumnsCard,
  ZentraVolumeCard,
} from '../../components/dashboard/ZentraAnalytics';
import CourseCard from '../../components/courses/CourseCard';
import Badge from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function StudentOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const stats = data?.stats || {
    totalEnrolled: 0,
    inProgress: 0,
    completed: 0,
    totalLearningHours: 0,
    certificatesCount: 0,
  };

  const totalEnrolledSafe = Math.max(stats.totalEnrolled || 0, 1);
  const completedPct = Math.round(((stats.completed || 0) / totalEnrolledSafe) * 100);
  const inProgressPct = Math.round(((stats.inProgress || 0) / totalEnrolledSafe) * 100);
  const certPct = Math.round(((stats.certificatesCount || 0) / totalEnrolledSafe) * 100);

  const metricColumns = [
    {
      label: 'Enrolled Courses',
      value: stats.totalEnrolled,
      rawValue: stats.totalEnrolled,
      tooltipText: `${stats.totalEnrolled} enrolled · ${stats.inProgress} active`,
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      rawValue: stats.inProgress,
      tooltipText: `${stats.inProgress} course(s) currently active`,
    },
    {
      label: 'Completed',
      value: stats.completed,
      rawValue: stats.completed,
      tooltipText: `${stats.completed} finished · ${completedPct}% completion`,
    },
    {
      label: 'Learning Hours',
      value: `${stats.totalLearningHours}h`,
      rawValue: stats.totalLearningHours,
      tooltipText: `${stats.totalLearningHours}h logged from completed lessons`,
    },
    {
      label: 'Certificates',
      value: stats.certificatesCount,
      rawValue: stats.certificatesCount,
      tooltipText: `${stats.certificatesCount} verifiable PDF credential(s)`,
    },
  ];

  return (
    <div className="space-y-6">
      <ZentraOverviewHeader
        title="Overview"
        subtitle={`Welcome back, ${user?.name?.split(' ')[0] || 'Learner'} — track your learning momentum, deadlines, and credentials.`}
        actions={
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 rounded-full bg-[#181B20] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            Browse Courses <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {/* Zentra Asymmetric Hero Analytics Grid (8 / 4 Columns) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ZentraColumnsCard
            title="Learning Summary"
            columns={metricColumns}
            actionTo="/student/progress"
            actionTitle="View learning progress"
            quickLinks={[
              { to: '/student/courses', label: 'My Courses' },
              { to: '/student/assignments', label: 'Assignments' },
              { to: '/student/quizzes', label: 'Quizzes' },
              { to: '/student/certificates', label: 'Certificates' },
            ]}
          />
        </div>

        <div className="lg:col-span-4">
          <ZentraVolumeCard
            title="Learning Hours"
            heroValue={`${stats.totalLearningHours}h`}
            heroSubtitle="Total time across completed lessons"
            bars={[
              {
                label: 'Completed Courses',
                valueText: `${stats.completed} / ${stats.totalEnrolled}`,
                percent: completedPct,
                tone: 'green',
              },
              {
                label: 'In Progress',
                valueText: `${stats.inProgress} active`,
                percent: inProgressPct,
                tone: 'blue',
              },
              {
                label: 'Certificates Earned',
                valueText: `${stats.certificatesCount} issued`,
                percent: certPct,
                tone: 'amber',
              },
            ]}
          />
        </div>
      </div>

      {/* Charts + Upcoming Assignments */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="zentra-card p-5 sm:p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Course Progress (%)</h3>
            <Link
              to="/student/courses"
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-900 hover:text-slate-900"
            >
              View all courses
            </Link>
          </div>
          {data?.progressChart?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.progressChart}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                    }}
                  />
                  <Bar dataKey="progress" fill="#2563eb" radius={[8, 8, 0, 0]} name="Progress %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-52 items-center justify-center text-sm text-slate-400">
              Enroll in a course to see your progress analytics here.
            </div>
          )}
        </div>

        <div className="zentra-card p-5 sm:p-6 lg:col-span-5">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Upcoming Assignments</h3>
            <Link
              to="/student/assignments"
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-900 hover:text-slate-900"
            >
              View all
            </Link>
          </div>
          {data?.upcomingAssignments?.length > 0 ? (
            <ul className="space-y-3">
              {data.upcomingAssignments.map((a) => (
                <li
                  key={a._id}
                  className="rounded-2xl border border-slate-100 bg-[#F8F9FB] p-3.5 transition hover:border-slate-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                    <Badge variant={a.submitted ? 'emerald' : 'amber'}>
                      {a.submitted ? 'Submitted' : 'Due'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{a.course?.title}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Deadline: {formatDate(a.deadline)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-slate-400">
              No upcoming assignments right now.
            </p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      {data?.recentActivity?.length > 0 && (
        <div className="zentra-card p-5 sm:p-6">
          <h3 className="text-base font-semibold text-slate-900">Recent Learning Activity</h3>
          <ul className="mt-4 divide-y divide-slate-100">
            {data.recentActivity.map((act, idx) => (
              <li key={idx} className="flex items-center justify-between gap-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      act.type === 'lesson'
                        ? 'bg-blue-50 text-blue-600'
                        : 'bg-emerald-50 text-emerald-600'
                    }`}
                  >
                    {act.type === 'lesson' ? (
                      <PlayCircle className="h-4 w-4" />
                    ) : (
                      <FileCheck2 className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {act.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">{act.subtitle}</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-400">
                  {formatDate(act.date)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommended Courses */}
      {data?.recommendedCourses?.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Recommended for You</h3>
            <Link
              to="/courses"
              className="text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              Explore catalog &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.recommendedCourses.map((c) => (
              <CourseCard key={c._id} course={c} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
