import { useEffect, useState } from 'react';
import { CheckCircle2, FileCheck2, ClipboardList } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDateTime } from '../../utils/formatters';

export default function StudentProgressPage() {
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/history')
      .then((res) => setHistory(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const { lessonLogs = [], quizLogs = [], submissionLogs = [] } = history || {};

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Learning Progress & History</h2>
        <p className="mt-1 text-sm text-slate-500">
          Complete record of your completed lessons, quiz scores, and assignment submissions.
        </p>
      </div>

      {/* Quiz Attempts Table */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
          <FileCheck2 className="h-5 w-5 text-brand-600" />
          <h3 className="text-base font-bold text-slate-900">Quiz History</h3>
        </div>
        {quizLogs.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No quiz attempts recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Quiz</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Score</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quizLogs.map((q) => (
                  <tr key={q._id}>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {q.quiz?.title}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{q.course?.title}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {q.score}/{q.totalMarks} ({q.percentage}%)
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={q.passed ? 'emerald' : 'rose'}>
                        {q.passed ? 'Passed' : 'Failed'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDateTime(q.submittedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Completed Lessons Log */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">Completed Lessons</h3>
        </div>
        {lessonLogs.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No lessons completed yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {lessonLogs.map((l) => (
              <div
                key={l._id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{l.lesson?.title}</p>
                  <p className="text-xs text-slate-500">{l.course?.title}</p>
                </div>
                <span className="text-xs text-slate-400">
                  {formatDateTime(l.completedAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assignment Submissions */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
          <ClipboardList className="h-5 w-5 text-amber-600" />
          <h3 className="text-base font-bold text-slate-900">Assignment Submissions</h3>
        </div>
        {submissionLogs.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No assignments submitted yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {submissionLogs.map((s) => (
              <div
                key={s._id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{s.assignment?.title}</p>
                  <p className="text-xs text-slate-500">{s.course?.title}</p>
                </div>
                <Badge variant={s.status === 'evaluated' ? 'emerald' : 'amber'}>
                  {s.status === 'evaluated'
                    ? `${s.marks}/${s.assignment?.maxMarks}`
                    : 'Submitted'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

