import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, PlayCircle, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';
import { getAssetUrl, FALLBACK_THUMBNAIL } from '../../utils/formatters';

export default function StudentCoursesPage() {
  const [filter, setFilter] = useState('all');
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/enrollments/my-courses?status=${filter}`)
      .then((res) => setEnrollments(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">My Enrolled Courses</h2>
          <p className="mt-1 text-sm text-slate-500">
            Pick up right where you left off and complete lessons to unlock certificates.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {[
            { id: 'all', label: 'All Courses' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'completed', label: 'Completed' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoader />
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses in this view"
          description="Explore our catalog to enroll in free or paid courses."
          action={
            <Link to="/courses" className="btn-primary">
              Browse Courses
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {enrollments.map((enr) => {
            const c = enr.course;
            const isCompleted = enr.status === 'completed' || enr.progress === 100;
            return (
              <div key={enr._id} className="card flex flex-col overflow-hidden">
                <div className="relative aspect-[16/9] bg-slate-100">
                  <img
                    src={getAssetUrl(c.thumbnail) || FALLBACK_THUMBNAIL}
                    alt={c.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_THUMBNAIL;
                    }}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute right-3 top-3">
                    <Badge variant={isCompleted ? 'emerald' : 'brand'}>
                      {isCompleted ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Completed
                        </>
                      ) : (
                        `${enr.progress || 0}% Done`
                      )}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 text-base font-bold text-slate-900">
                    {c.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Instructor: {c.trainer?.name}
                  </p>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-600">
                        {enr.completedLessonsCount || 0} / {enr.totalLessonsCount || c.totalLessons || 0} lessons
                      </span>
                      <span className="text-brand-600">{enr.progress || 0}%</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isCompleted ? 'bg-emerald-500' : 'bg-brand-600'
                        }`}
                        style={{ width: `${enr.progress || 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-auto pt-5">
                    <Link
                      to={`/learn/${c._id}`}
                      className="btn-primary w-full"
                    >
                      <PlayCircle className="h-4 w-4" />
                      {enr.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

