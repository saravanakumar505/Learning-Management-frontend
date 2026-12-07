import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  PlusCircle,
  Edit3,
  Layers,
  Trash2,
  Send,
  Globe,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';
import { formatPrice, getAssetUrl, FALLBACK_THUMBNAIL } from '../../utils/formatters';

export default function TrainerCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCourses = async () => {
    try {
      const res = await api.get('/trainer/courses');
      setCourses(res.data.data || []);
    } catch (_err) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleSubmitApproval = async (courseId) => {
    try {
      const res = await api.post(`/courses/${courseId}/submit-approval`);
      toast.success(res.data.message);
      await loadCourses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handlePublish = async (courseId) => {
    try {
      const res = await api.post(`/courses/${courseId}/publish`);
      toast.success(res.data.message);
      await loadCourses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (courseId, title) => {
    if (!window.confirm(`Delete draft course "${title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/courses/${courseId}`);
      toast.success('Course deleted.');
      await loadCourses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">My Courses</h2>
          <p className="mt-1 text-sm text-slate-500">
            Create courses, manage sections and lessons, submit for review, and publish.
          </p>
        </div>
        <Link to="/trainer/courses/new" className="btn-primary self-start sm:self-auto">
          <PlusCircle className="h-4 w-4" /> Create Course
        </Link>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses created yet"
          description="Build your first course with video lessons, downloadable resources, quizzes, and assignments."
          action={
            <Link to="/trainer/courses/new" className="btn-primary">
              Create Your First Course
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {courses.map((c) => (
            <div key={c._id} className="card overflow-hidden p-4 sm:p-5">
              <div className="flex flex-col gap-4 md:flex-row">
                <img
                  src={getAssetUrl(c.thumbnail) || FALLBACK_THUMBNAIL}
                  alt={c.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_THUMBNAIL;
                  }}
                  className="h-36 w-full rounded-xl object-cover md:h-28 md:w-44 shrink-0 bg-slate-100"
                />

                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={statusBadgeVariant(c.status)} className="capitalize">
                        {c.status}
                      </Badge>
                      {c.category?.name && <Badge variant="slate">{c.category.name}</Badge>}
                      <span className="text-xs font-bold text-slate-700">
                        {formatPrice(c.price)}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-bold text-slate-900">{c.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {c.totalLessons || 0} lessons &bull; {c.enrollmentCount || 0} students &bull;{' '}
                      Rating: {Number(c.averageRating || 0).toFixed(1)}
                    </p>

                    {c.status === 'rejected' && c.rejectionReason && (
                      <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        <span>
                          <strong>Admin Feedback:</strong> {c.rejectionReason}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      to={`/trainer/courses/${c._id}/builder`}
                      className="btn-primary py-1.5 px-3 text-xs"
                    >
                      <Layers className="h-3.5 w-3.5" /> Curriculum Builder
                    </Link>
                    <Link
                      to={`/trainer/courses/${c._id}/edit`}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit Details
                    </Link>
                    {['draft', 'rejected'].includes(c.status) && (
                      <button
                        type="button"
                        onClick={() => handleSubmitApproval(c._id)}
                        className="btn-secondary py-1.5 px-3 text-xs text-brand-700 border-brand-200 hover:bg-brand-50"
                      >
                        <Send className="h-3.5 w-3.5" /> Submit for Approval
                      </button>
                    )}
                    {c.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => handlePublish(c._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Globe className="h-3.5 w-3.5" /> Publish Live
                      </button>
                    )}
                    {['draft', 'rejected'].includes(c.status) && (
                      <button
                        type="button"
                        onClick={() => handleDelete(c._id, c.title)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

