import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, XCircle, Trash2, Eye, Search } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeleton';
import { formatPrice, getAssetUrl, FALLBACK_THUMBNAIL } from '../../utils/formatters';

export default function AdminCoursesPage({ defaultStatus = 'all' }) {
  const [courses, setCourses] = useState([]);
  const [statusFilter, setStatusFilter] = useState(defaultStatus);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      params.set('limit', '50');
      const res = await api.get(`/admin/courses?${params.toString()}`);
      setCourses(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    setStatusFilter(defaultStatus);
  }, [defaultStatus]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleApprove = async (courseId, autoPublish = true) => {
    try {
      const res = await api.put(`/admin/courses/${courseId}/approve`, { autoPublish });
      toast.success(res.data.message);
      await loadCourses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return toast.error('Rejection reason is required.');
    try {
      await api.put(`/admin/courses/${rejectModal._id}/reject`, {
        reason: rejectReason.trim(),
      });
      toast.success('Course rejected with feedback sent to trainer.');
      setRejectModal(null);
      setRejectReason('');
      await loadCourses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (courseId, title) => {
    if (!window.confirm(`Permanently delete course "${title}"?`)) return;
    try {
      await api.delete(`/courses/${courseId}`);
      toast.success('Course deleted.');
      await loadCourses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          {defaultStatus === 'pending' ? 'Course Approval Queue' : 'Manage All Courses'}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Review submitted courses, approve for publication, or reject with actionable feedback.
        </p>
      </div>

      <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by title..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Approval</option>
          <option value="published">Published</option>
          <option value="approved">Approved</option>
          <option value="draft">Draft</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <PageLoader />
      ) : courses.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          No courses match the current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {courses.map((c) => (
            <div key={c._id} className="card p-4 sm:p-5">
              <div className="flex flex-col gap-4 md:flex-row">
                <img
                  src={getAssetUrl(c.thumbnail) || FALLBACK_THUMBNAIL}
                  alt={c.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_THUMBNAIL;
                  }}
                  className="h-32 w-full rounded-xl object-cover md:h-24 md:w-40 shrink-0"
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
                    <h3 className="mt-1.5 text-base font-bold text-slate-900">{c.title}</h3>
                    <p className="text-xs text-slate-500">
                      Trainer: <strong>{c.trainer?.name}</strong> ({c.trainer?.email}) &bull;{' '}
                      {c.totalLessons || 0} lessons &bull; {c.enrollmentCount || 0} enrollments
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Link to={`/courses/${c._id}`} className="btn-secondary py-1.5 px-3 text-xs">
                      <Eye className="h-3.5 w-3.5" /> Inspect
                    </Link>
                    {['pending', 'draft', 'rejected'].includes(c.status) && (
                      <button
                        type="button"
                        onClick={() => handleApprove(c._id, true)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve & Publish
                      </button>
                    )}
                    {c.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => {
                          setRejectModal(c);
                          setRejectReason('');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(c._id, c.title)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(rejectModal)}
        onClose={() => setRejectModal(null)}
        title={`Reject Course: ${rejectModal?.title || ''}`}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <div>
            <label className="label-text">Reason for Rejection (visible to trainer) *</label>
            <textarea
              rows={4}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Explain what needs to be improved before approval..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectModal(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-danger">
              Send Rejection Feedback
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

