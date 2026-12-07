import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Eye, HelpCircle, PlusCircle } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDateTime } from '../../utils/formatters';

const newBlankQuestion = () => ({
  questionText: '',
  type: 'mcq',
  options: ['', '', '', ''],
  correctAnswers: [0],
  marks: 2,
  explanation: '',
});

export default function TrainerQuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [resultsModal, setResultsModal] = useState(null);

  const [form, setForm] = useState({
    course: '',
    title: '',
    description: '',
    timeLimit: 15,
    passingPercentage: 60,
    maxAttempts: 3,
    showCorrectAnswers: true,
    isRequired: true,
    questions: [newBlankQuestion()],
  });

  const loadData = async () => {
    try {
      const [qRes, cRes] = await Promise.all([
        api.get('/quizzes'),
        api.get('/trainer/courses'),
      ]);
      setQuizzes(qRes.data.data || []);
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

  const updateQuestion = (idx, patch) => {
    setForm((prev) => {
      const questions = [...prev.questions];
      questions[idx] = { ...questions[idx], ...patch };
      return { ...prev, questions };
    });
  };

  const handleQuestionTypeChange = (idx, nextType) => {
    if (nextType === 'true_false') {
      updateQuestion(idx, {
        type: nextType,
        options: ['True', 'False'],
        correctAnswers: [0],
      });
    } else {
      updateQuestion(idx, {
        type: nextType,
        options: ['', '', '', ''],
        correctAnswers: [0],
      });
    }
  };

  const toggleCorrectAnswer = (qIdx, optIdx) => {
    const q = form.questions[qIdx];
    if (q.type === 'multi_select') {
      const exists = q.correctAnswers.includes(optIdx);
      const next = exists
        ? q.correctAnswers.filter((i) => i !== optIdx)
        : [...q.correctAnswers, optIdx];
      updateQuestion(qIdx, { correctAnswers: next.length ? next : [optIdx] });
    } else {
      updateQuestion(qIdx, { correctAnswers: [optIdx] });
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    if (!form.course) return toast.error('Create a course first.');
    const cleanedQuestions = form.questions.map((q) => ({
      ...q,
      options: q.options.map((o) => o.trim()).filter(Boolean),
    }));
    if (cleanedQuestions.some((q) => !q.questionText.trim() || q.options.length < 2)) {
      return toast.error('Each question must have text and at least 2 options.');
    }
    setSaving(true);
    try {
      await api.post('/quizzes', { ...form, questions: cleanedQuestions });
      toast.success('Quiz created successfully!');
      setCreateOpen(false);
      setForm({
        course: courses[0]?._id || '',
        title: '',
        description: '',
        timeLimit: 15,
        passingPercentage: 60,
        maxAttempts: 3,
        showCorrectAnswers: true,
        isRequired: true,
        questions: [newBlankQuestion()],
      });
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuiz = async (id) => {
    if (!window.confirm('Delete this quiz and all student attempts?')) return;
    try {
      await api.delete(`/quizzes/${id}`);
      toast.success('Quiz deleted.');
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const viewResults = async (quizId) => {
    try {
      const res = await api.get(`/quizzes/${quizId}/results`);
      setResultsModal(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Quiz Management</h2>
          <p className="mt-1 text-sm text-slate-500">
            Build timed quizzes with MCQ, True/False, and Multi-Select questions and monitor scores.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="btn-primary self-start sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" /> Create Quiz
        </button>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No quizzes created yet"
          description="Add graded quizzes to test student understanding and gate course certificates."
          action={
            <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
              Create First Quiz
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {quizzes.map((q) => (
            <div key={q._id} className="card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="brand">{q.course?.title}</Badge>
                  <Badge variant="slate">{q.questionCount} Questions</Badge>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">{q.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {q.timeLimit} mins &bull; Pass: {q.passingPercentage}% &bull; Max Attempts:{' '}
                  {q.maxAttempts}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                  <div>
                    <p className="text-[11px] text-slate-500">Attempts</p>
                    <p className="font-bold text-slate-900">{q.totalAttempts}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Avg Score</p>
                    <p className="font-bold text-brand-600">{q.avgPercentage}%</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Pass Rate</p>
                    <p className="font-bold text-emerald-600">{q.passRate}%</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => viewResults(q._id)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" /> View Results
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteQuiz(q._id)}
                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Quiz Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Quiz"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleCreateQuiz} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              <label className="label-text">Quiz Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Module 1 Knowledge Check"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label-text text-xs">Time Limit (mins)</label>
              <input
                type="number"
                min="1"
                value={form.timeLimit}
                onChange={(e) => setForm({ ...form, timeLimit: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text text-xs">Pass Percentage (%)</label>
              <input
                type="number"
                min="1"
                max="100"
                value={form.passingPercentage}
                onChange={(e) =>
                  setForm({ ...form, passingPercentage: Number(e.target.value) })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text text-xs">Max Attempts</label>
              <input
                type="number"
                min="1"
                value={form.maxAttempts}
                onChange={(e) =>
                  setForm({ ...form, maxAttempts: Number(e.target.value) })
                }
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                Questions ({form.questions.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, questions: [...form.questions, newBlankQuestion()] })
                }
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add Question
              </button>
            </div>

            {form.questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-brand-700">
                    Question {qIdx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={q.type}
                      onChange={(e) => handleQuestionTypeChange(qIdx, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                    >
                      <option value="mcq">Multiple Choice</option>
                      <option value="true_false">True / False</option>
                      <option value="multi_select">Multiple Select</option>
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={q.marks}
                      onChange={(e) =>
                        updateQuestion(qIdx, { marks: Number(e.target.value) })
                      }
                      className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                      title="Marks"
                    />
                    {form.questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            questions: form.questions.filter((_, i) => i !== qIdx),
                          })
                        }
                        className="text-rose-600 hover:underline text-xs"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  required
                  value={q.questionText}
                  onChange={(e) =>
                    updateQuestion(qIdx, { questionText: e.target.value })
                  }
                  placeholder="Enter question prompt..."
                  className="input-field bg-white"
                />

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Options (check the correct answer{q.type === 'multi_select' ? 's' : ''}):
                  </p>
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input
                        type={q.type === 'multi_select' ? 'checkbox' : 'radio'}
                        name={`q-correct-${qIdx}`}
                        checked={q.correctAnswers.includes(optIdx)}
                        onChange={() => toggleCorrectAnswer(qIdx, optIdx)}
                        className="h-4 w-4 text-brand-600"
                      />
                      <input
                        type="text"
                        required
                        disabled={q.type === 'true_false'}
                        value={opt}
                        onChange={(e) => {
                          const opts = [...q.options];
                          opts[optIdx] = e.target.value;
                          updateQuestion(qIdx, { options: opts });
                        }}
                        placeholder={`Option ${optIdx + 1}`}
                        className="input-field py-1.5 bg-white text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Creating...' : 'Save Quiz'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Results Modal */}
      <Modal
        isOpen={Boolean(resultsModal)}
        onClose={() => setResultsModal(null)}
        title={`Quiz Results: ${resultsModal?.quizTitle || ''}`}
        maxWidth="max-w-2xl"
      >
        {resultsModal?.attempts?.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No student has attempted this quiz yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Student</th>
                  <th className="px-4 py-2.5">Score</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resultsModal?.attempts?.map((a) => (
                  <tr key={a._id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {a.student?.name}
                    </td>
                    <td className="px-4 py-3 font-bold">
                      {a.score}/{a.totalMarks} ({a.percentage}%)
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={a.passed ? 'emerald' : 'rose'}>
                        {a.passed ? 'Passed' : 'Failed'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateTime(a.submittedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
}

