import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ClipboardList, Calendar, Download, Upload, CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate, getAssetUrl } from '../../utils/formatters';

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAssignments = async () => {
    try {
      const res = await api.get('/assignments');
      setAssignments(res.data.data || []);
    } catch (_err) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  const openSubmitModal = (a) => {
    setActiveAssignment(a);
    setSubmissionText(a.submission?.submissionText || '');
    setFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!submissionText.trim() && !file) {
      return toast.error('Please enter your response or attach a file.');
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('submissionText', submissionText);
      if (file) fd.append('file', file);

      await api.post(`/assignments/${activeAssignment._id}/submit`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Assignment submitted successfully!');
      setActiveAssignment(null);
      await loadAssignments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">My Assignments</h2>
        <p className="mt-1 text-sm text-slate-500">
          Submit your work before deadlines and review trainer marks and feedback.
        </p>
      </div>

      {assignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assignments yet"
          description="Assignments posted in your enrolled courses will appear here."
        />
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => {
            const sub = a.submission;
            const pastDue = new Date() > new Date(a.deadline);
            return (
              <div key={a._id} className="card p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="brand">{a.course?.title}</Badge>
                      {sub ? (
                        <Badge variant={statusBadgeVariant(sub.status)}>
                          {sub.status === 'evaluated'
                            ? `Evaluated: ${sub.marks}/${a.maxMarks}`
                            : 'Submitted'}
                        </Badge>
                      ) : (
                        <Badge variant={pastDue ? 'rose' : 'amber'}>
                          {pastDue ? 'Past Deadline' : 'Pending Submission'}
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{a.title}</h3>
                    <p className="text-sm text-slate-600">{a.description}</p>
                    {a.instructions && (
                      <p className="text-xs text-slate-500">
                        <strong>Instructions:</strong> {a.instructions}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Calendar className="h-3.5 w-3.5" /> Due: {formatDate(a.deadline)}
                      </span>
                      <span>Max Marks: {a.maxMarks}</span>
                      {a.attachmentUrl && (
                        <a
                          href={getAssetUrl(a.attachmentUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" /> Download Brief
                        </a>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openSubmitModal(a)}
                    className={sub ? 'btn-secondary shrink-0' : 'btn-primary shrink-0'}
                  >
                    <Upload className="h-4 w-4" />
                    {sub ? 'Update Submission' : 'Submit Work'}
                  </button>
                </div>

                {sub && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Submitted on {formatDate(sub.submittedAt)}
                        {sub.isLate ? ' (Late)' : ''}
                      </span>
                      {sub.fileUrl && (
                        <a
                          href={getAssetUrl(sub.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-brand-600 hover:underline"
                        >
                          View Uploaded File
                        </a>
                      )}
                    </div>
                    {sub.submissionText && (
                      <p className="mt-2 text-xs text-slate-600">{sub.submissionText}</p>
                    )}
                    {sub.status === 'evaluated' && (
                      <div className="mt-3 border-t border-slate-200 pt-3">
                        <p className="text-xs font-bold text-emerald-700">
                          Trainer Score: {sub.marks} / {a.maxMarks}
                        </p>
                        {sub.feedback && (
                          <p className="mt-1 text-xs text-slate-700">
                            <strong>Feedback:</strong> {sub.feedback}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(activeAssignment)}
        onClose={() => setActiveAssignment(null)}
        title={`Submit: ${activeAssignment?.title || ''}`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text">Written Submission / Solution Link</label>
            <textarea
              rows={5}
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Write your solution summary or paste a repository/document URL..."
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Attach File (PDF, ZIP, DOCX, Image — optional)</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="input-field file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-700"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveAssignment(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

