import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { PlusCircle, ClipboardList, Eye, Trash2, CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate, getAssetUrl } from '../../utils/formatters';

export default function TrainerAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [subsModal, setSubsModal] = useState(null);
  const [evalTarget, setEvalTarget] = useState(null);
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');

  const [form, setForm] = useState({
    course: '',
    title: '',
    description: '',
    instructions: '',
    deadline: '',
    maxMarks: 100,
    file: null,
  });

  const loadData = async () => {
    try {
      const [aRes, cRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/trainer/courses'),
      ]);
      setAssignments(aRes.data.data || []);
      const courseList = cRes.data.data || [];
      setCourses(courseList);
      if (courseList.length > 0) {
        setForm((prev) => ({ ...prev, course: prev.course || courseList[0]._id }));
      }
    } catch (_err) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('course', form.course);
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('instructions', form.instructions);
      fd.append('deadline', form.deadline);
      fd.append('maxMarks', String(form.maxMarks));
      if (form.file) fd.append('attachment', form.file);

      await api.post('/assignments', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Assignment created and students notified!');
      setCreateOpen(false);
      setForm({
        course: courses[0]?._id || '',
        title: '',
        description: '',
        instructions: '',
        deadline: '',
        maxMarks: 100,
        file: null,
      });
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this assignment and all student submissions?')) return;
    try {
      await api.delete(`/assignments/${id}`);
      toast.success('Assignment deleted.');
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openSubmissions = async (assignmentId) => {
    try {
      const res = await api.get(`/assignments/${assignmentId}/submissions`);
      setSubsModal(res.data.data);
      setEvalTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleEvaluate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/assignments/${evalTarget._id}/evaluate`, {
        marks: Number(marks),
        feedback,
      });
      toast.success('Submission evaluated and student notified!');
      await openSubmissions(subsModal.assignment._id);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Assignments</h2>
          <p className="mt-1 text-sm text-slate-500">
            Post practical assignments, review student submissions, and provide marks and feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="btn-primary self-start sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" /> Create Assignment
        </button>
      </div>

      {assignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assignments posted yet"
          description="Create assignments to assess real-world student skills."
          action={
            <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
              Create Assignment
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => (
            <div
              key={a._id}
              className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="brand">{a.course?.title}</Badge>
                  <Badge variant="slate">Max: {a.maxMarks} marks</Badge>
                  <Badge variant="emerald">
                    {a.evaluatedCount}/{a.totalSubmissions} Evaluated
                  </Badge>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900">{a.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Due: {formatDate(a.deadline)} &bull; {a.totalSubmissions} submission(s)
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openSubmissions(a._id)}
                  className="btn-primary py-2 px-3.5 text-xs"
                >
                  <Eye className="h-4 w-4" /> Review Submissions ({a.totalSubmissions})
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(a._id)}
                  className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Assignment"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label-text">Course *</label>
            <select
              required
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="input-field"
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Assignment Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Instructions</label>
            <textarea
              rows={2}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Deadline *</label>
              <input
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Max Marks</label>
              <input
                type="number"
                min="1"
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-text">Attachment Brief (optional)</label>
            <input
              type="file"
              onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Posting...' : 'Publish Assignment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Review Submissions Modal */}
      <Modal
        isOpen={Boolean(subsModal)}
        onClose={() => setSubsModal(null)}
        title={`Submissions: ${subsModal?.assignment?.title || ''}`}
        maxWidth="max-w-3xl"
      >
        {subsModal?.submissions?.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No student submissions received yet.
          </p>
        ) : (
          <div className="space-y-4">
            {subsModal?.submissions?.map((sub) => (
              <div key={sub._id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900">{sub.student?.name}</p>
                    <p className="text-xs text-slate-500">
                      {sub.student?.email} &bull; Submitted {formatDate(sub.submittedAt)}
                    </p>
                  </div>
                  <Badge variant={statusBadgeVariant(sub.status)}>
                    {sub.status === 'evaluated'
                      ? `${sub.marks}/${subsModal.assignment.maxMarks}`
                      : 'Needs Review'}
                  </Badge>
                </div>

                {sub.submissionText && (
                  <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                    {sub.submissionText}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {sub.fileUrl ? (
                    <a
                      href={getAssetUrl(sub.fileUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-brand-600 hover:underline"
                    >
                      Download Submitted File ({sub.fileName || 'Attachment'})
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">No file attached</span>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setEvalTarget(sub);
                      setMarks(sub.marks ?? '');
                      setFeedback(sub.feedback || '');
                    }}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {sub.status === 'evaluated' ? 'Update Grade' : 'Evaluate'}
                  </button>
                </div>

                {evalTarget?._id === sub._id && (
                  <form
                    onSubmit={handleEvaluate}
                    className="mt-3 rounded-xl border border-brand-200 bg-brand-50/40 p-4 space-y-3"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="label-text text-xs">
                          Marks (0 – {subsModal.assignment.maxMarks})
                        </label>
                        <input
                          type="number"
                          required
                          min="0"
                          max={subsModal.assignment.maxMarks}
                          value={marks}
                          onChange={(e) => setMarks(e.target.value)}
                          className="input-field bg-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="label-text text-xs">Feedback for Student</label>
                        <input
                          type="text"
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          placeholder="Great structure! Consider adding error cases..."
                          className="input-field bg-white"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEvalTarget(null)}
                        className="btn-secondary py-1.5 text-xs"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-primary py-1.5 text-xs">
                        Save Grade
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

