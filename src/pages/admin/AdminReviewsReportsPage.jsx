import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Award, FileCheck2, Mail } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge from '../../components/common/Badge';
import StarRating from '../../components/common/StarRating';
import StatCard from '../../components/dashboard/StatCard';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function AdminReviewsReportsPage({ mode = 'reports' }) {
  const [reports, setReports] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      if (mode === 'reviews') {
        const res = await api.get('/admin/reviews');
        setReviews(res.data.data || []);
      } else {
        const [repRes, msgRes] = await Promise.all([
          api.get('/admin/reports'),
          api.get('/contact'),
        ]);
        setReports(repRes.data.data);
        setMessages(msgRes.data.data || []);
      }
    } catch (_err) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [mode]);

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Remove this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('Review removed.');
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;

  if (mode === 'reviews') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Moderate Course Reviews</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review student ratings across all published courses.
          </p>
        </div>

        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">No reviews yet.</div>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="card flex items-start justify-between gap-4 p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{r.student?.name}</span>
                    <StarRating rating={r.rating} />
                    <Badge variant="brand">{r.course?.title}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{r.comment}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatDate(r.createdAt)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReview(r._id)}
                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          Platform Reports & Quiz Analytics
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Quiz pass rates, top performing courses, certificates issued, and contact inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Quiz Attempts"
          value={reports?.quizStats?.totalAttempts || 0}
          subtext={`Avg Score: ${reports?.quizStats?.avgPercentage || 0}%`}
          icon={FileCheck2}
          tone="brand"
        />
        <StatCard
          label="Quiz Pass Rate"
          value={`${reports?.quizStats?.passRate || 0}%`}
          subtext="Across all graded quizzes"
          icon={FileCheck2}
          tone="emerald"
        />
        <StatCard
          label="Certificates Issued"
          value={reports?.certificatesIssued || 0}
          subtext="Verified official PDFs"
          icon={Award}
          tone="amber"
        />
      </div>

      {/* Recent Quiz Results */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">Recent Quiz Results</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Quiz</th>
                <th className="px-5 py-3">Course</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(reports?.recentQuizAttempts || []).map((a) => (
                <tr key={a._id}>
                  <td className="px-5 py-3 font-semibold text-slate-900">{a.student?.name}</td>
                  <td className="px-5 py-3 text-slate-700">{a.quiz?.title}</td>
                  <td className="px-5 py-3 text-slate-500">{a.course?.title}</td>
                  <td className="px-5 py-3 font-bold">
                    {a.score}/{a.totalMarks} ({a.percentage}%)
                  </td>
                  <td className="px-5 py-3">
                    <Badge variant={a.passed ? 'emerald' : 'rose'}>
                      {a.passed ? 'Passed' : 'Failed'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contact Messages */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
          <Mail className="h-4.5 w-4.5 text-brand-600" />
          <h3 className="text-base font-bold text-slate-900">
            Contact Form Inquiries ({messages.length})
          </h3>
        </div>
        {messages.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No contact inquiries yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {messages.map((m) => (
              <div key={m._id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-slate-900">{m.subject}</p>
                  <span className="text-xs text-slate-400">{formatDate(m.createdAt)}</span>
                </div>
                <p className="text-xs text-brand-600">
                  From: {m.name} ({m.email})
                </p>
                <p className="mt-2 text-sm text-slate-600">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

