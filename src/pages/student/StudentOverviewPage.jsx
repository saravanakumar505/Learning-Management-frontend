import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Award,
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
import StatCard from '../../components/dashboard/StatCard';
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

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6 text-white shadow-lg sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              Learner Dashboard
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back, {user?.name?.split(' ')[0]}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Track your learning momentum, upcoming deadlines, and verified credentials.
            </p>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-brand-50 sm:self-auto"
          >
            Browse New Courses <ArrowRight className="h-4 w-4 text-brand-600" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Enrolled Courses"
          value={stats.totalEnrolled}
          subtext={`${stats.inProgress} in progress`}
          icon={BookOpen}
          tone="brand"
        />
        <StatCard
          label="Completed Courses"
          value={stats.completed}
          subtext={`${stats.certificatesCount} certificate(s) issued`}
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Total Learning Hours"
          value={`${stats.totalLearningHours}h`}
          subtext="From completed lessons"
          icon={Clock}
          tone="sky"
        />
        <StatCard
          label="Certificates Earned"
          value={stats.certificatesCount}
          subtext="Verifiable PDF credentials"
          icon={Award}
          tone="amber"
        />
      </div>

      {/* Charts + Upcoming Assignments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Course Progress (%)</h3>
            <Link
              to="/student/courses"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View all courses
            </Link>
          </div>
          {data?.progressChart?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.progressChart} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="progress" fill="#4f46e5" radius={[6, 6, 0, 0]} name="Progress %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-52 items-center justify-center text-sm text-slate-500">
              Enroll in a course to see your progress analytics here.
            </div>
          )}
        </div>

        <div className="card p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Upcoming Assignments</h3>
            <Link
              to="/student/assignments"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View all
            </Link>
          </div>
          {data?.upcomingAssignments?.length > 0 ? (
            <ul className="space-y-3">
              {data.upcomingAssignments.map((a) => (
                <li
                  key={a._id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">{a.title}</p>
                    <Badge variant={a.submitted ? 'emerald' : 'amber'}>
                      {a.submitted ? 'Submitted' : 'Due'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{a.course?.title}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Deadline: {formatDate(a.deadline)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">
              No upcoming assignments right now.
            </p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      {data?.recentActivity?.length > 0 && (
        <div className="card p-5">
          <h3 className="text-base font-bold text-slate-900">Recent Learning Activity</h3>
          <ul className="mt-4 divide-y divide-slate-100">
            {data.recentActivity.map((act, idx) => (
              <li key={idx} className="flex items-center justify-between gap-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      act.type === 'lesson'
                        ? 'bg-brand-50 text-brand-600'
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
                <span className="shrink-0 text-xs text-slate-400">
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
            <h3 className="text-lg font-bold text-slate-900">Recommended for You</h3>
            <Link
              to="/courses"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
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

