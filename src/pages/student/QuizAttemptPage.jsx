import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Clock,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Award,
  HelpCircle,
  Target,
  Play,
  History,
  Sparkles,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeleton';

export default function QuizAttemptPage() {
  const { quizId } = useParams();
  const [quizData, setQuizData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [startedAt, setStartedAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedMap, setSelectedMap] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const loadQuiz = useCallback(async () => {
    try {
      const res = await api.get(`/quizzes/${quizId}`);
      setQuizData(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load quiz'));
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  useEffect(() => {
    loadQuiz();
  }, [loadQuiz]);

  const handleSubmitQuiz = useCallback(async () => {
    if (!quizData?.quiz || submitting) return;
    setSubmitting(true);
    try {
      const answers = quizData.quiz.questions.map((q) => ({
        questionId: q._id,
        selectedOptions: selectedMap[q._id] || [],
      }));
      const timeTakenSeconds = startedAt
        ? Math.floor((Date.now() - startedAt) / 1000)
        : 0;

      const res = await api.post(`/quizzes/${quizId}/submit`, {
        answers,
        startedAt: startedAt ? new Date(startedAt).toISOString() : undefined,
        timeTakenSeconds,
      });

      setResult(res.data.data);
      setStarted(false);
      toast.success(res.data.message);
      await loadQuiz();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }, [quizData, selectedMap, startedAt, quizId, submitting, loadQuiz]);

  useEffect(() => {
    if (!started || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, secondsLeft, handleSubmitQuiz]);

  if (loading || !quizData?.quiz) return <PageLoader />;

  const { quiz, attemptsUsed, attemptsRemaining, previousAttempts } = quizData;
  const answeredCount = quiz.questions.filter((q) => (selectedMap[q._id] || []).length > 0).length;

  const startQuiz = () => {
    setResult(null);
    setSelectedMap({});
    setCurrentIdx(0);
    setStartedAt(Date.now());
    setSecondsLeft((quiz.timeLimit || 15) * 60);
    setStarted(true);
  };

  const toggleOption = (question, optIdx) => {
    setSelectedMap((prev) => {
      const current = prev[question._id] || [];
      if (question.type === 'multi_select') {
        const next = current.includes(optIdx)
          ? current.filter((i) => i !== optIdx)
          : [...current, optIdx];
        return { ...prev, [question._id]: next };
      }
      return { ...prev, [question._id]: [optIdx] };
    });
  };

  const formatTimer = (s) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/student/quizzes"
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to My Quizzes
      </Link>

      {/* Pre-start Info Screen */}
      {!started && !result && (
        <div className="card overflow-hidden">
          {/* Executive Header Band */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 px-6 py-7 text-white sm:px-8 sm:py-8">
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-brand-500/20 blur-3xl" />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-200 ring-1 ring-white/15">
                <Sparkles className="h-3.5 w-3.5" /> {quiz.course?.title}
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {quiz.title}
              </h1>
              {quiz.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                  {quiz.description}
                </p>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {/* Stat Tiles */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-center transition hover:border-brand-200 hover:bg-white">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <HelpCircle className="h-4.5 w-4.5" />
                </div>
                <p className="mt-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Questions
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">
                  {quiz.questions.length}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-center transition hover:border-sky-200 hover:bg-white">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Clock className="h-4.5 w-4.5" />
                </div>
                <p className="mt-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Time Limit
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">
                  {quiz.timeLimit} mins
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-center transition hover:border-emerald-200 hover:bg-white">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Target className="h-4.5 w-4.5" />
                </div>
                <p className="mt-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Pass Mark
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">
                  {quiz.passingPercentage}%
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-center transition hover:border-brand-200 hover:bg-white">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <RotateCcw className="h-4.5 w-4.5" />
                </div>
                <p className="mt-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Attempts Left
                </p>
                <p className="mt-1 text-xl font-extrabold text-brand-600 tabular-nums">
                  {attemptsRemaining} / {quiz.maxAttempts}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {attemptsRemaining > 0 ? (
                <button type="button" onClick={startQuiz} className="btn-primary px-6 py-3 text-sm">
                  <Play className="h-4 w-4 fill-current" />
                  {attemptsUsed > 0 ? 'Start Retake Attempt' : 'Start Quiz Now'}
                </button>
              ) : (
                <p className="w-full rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm font-medium text-amber-800">
                  You have used all allowed attempts for this quiz.
                </p>
              )}
            </div>

            {previousAttempts?.length > 0 && (
              <div className="mt-8 border-t border-slate-200/80 pt-6">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-slate-400" />
                  <h2 className="text-sm font-extrabold text-slate-900">Previous Attempts</h2>
                </div>
                <div className="mt-3.5 space-y-2.5">
                  {previousAttempts.map((a) => (
                    <div
                      key={a._id}
                      className="flex items-center justify-between rounded-xl border border-slate-200/75 bg-slate-50/70 px-4 py-3.5 text-sm transition hover:border-slate-300 hover:bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-slate-700 ring-1 ring-slate-200">
                          #{a.attemptNumber}
                        </span>
                        <span className="font-bold text-slate-800">
                          Attempt #{a.attemptNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-slate-700">
                          {a.score}/{a.totalMarks} ({a.percentage}%)
                        </span>
                        <Badge variant={a.passed ? 'emerald' : 'rose'}>
                          {a.passed ? 'Passed' : 'Failed'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Quiz Engine */}
      {started && (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/80 px-6 py-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">{quiz.title}</h2>
              <p className="text-xs font-medium text-slate-500">
                Question {currentIdx + 1} of {quiz.questions.length} &bull; {answeredCount} answered
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-sm font-bold shadow-xs ring-1 ring-inset ${
                secondsLeft < 60
                  ? 'animate-pulse bg-rose-50 text-rose-700 ring-rose-200'
                  : 'bg-white text-brand-700 ring-brand-200/80'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTimer(secondsLeft)}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-brand-600 to-indigo-500 transition-all duration-300"
              style={{
                width: `${Math.round(((currentIdx + 1) / quiz.questions.length) * 100)}%`,
              }}
            />
          </div>

          {/* Question Navigator Pills */}
          <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-white px-6 py-3.5">
            {quiz.questions.map((q, idx) => {
              const answered = (selectedMap[q._id] || []).length > 0;
              return (
                <button
                  key={q._id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-8 w-8 rounded-lg text-xs font-bold transition ${
                    idx === currentIdx
                      ? 'bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-sm shadow-brand-600/25'
                      : answered
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Active Question */}
          {(() => {
            const q = quiz.questions[currentIdx];
            const selected = selectedMap[q._id] || [];
            return (
              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="brand">
                    {q.type === 'multi_select'
                      ? 'Multiple Select'
                      : q.type === 'true_false'
                      ? 'True / False'
                      : 'Single Choice'}
                  </Badge>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                    {q.marks} mark{q.marks > 1 ? 's' : ''}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold leading-snug text-slate-900">
                  {q.questionText}
                </h3>

                <div className="mt-6 space-y-3">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = selected.includes(optIdx);
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => toggleOption(q, optIdx)}
                        className={`flex w-full items-center gap-3.5 rounded-xl border p-4 text-left text-sm transition-all ${
                          isPicked
                            ? 'border-brand-500 bg-brand-50/70 font-semibold text-indigo-950 shadow-xs ring-2 ring-brand-500/20'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition ${
                            isPicked
                              ? 'border-brand-600 bg-brand-600 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-500'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => i - 1)}
                    className="btn-secondary"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </button>

                  {currentIdx < quiz.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="btn-primary"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmitQuiz}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/25 transition hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60"
                    >
                      {submitting ? 'Grading on Server...' : 'Submit Quiz'}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Results Breakdown */}
      {result && (
        <div className="space-y-6">
          <div className="card overflow-hidden p-7 text-center sm:p-10">
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl shadow-md ${
                result.attempt.passed
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25'
                  : 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-rose-500/25'
              }`}
            >
              {result.attempt.passed ? (
                <CheckCircle2 className="h-8 w-8" />
              ) : (
                <XCircle className="h-8 w-8" />
              )}
            </div>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
              {result.attempt.passed ? 'Quiz Passed!' : 'Keep Practicing'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Score: <strong className="text-slate-900">{result.attempt.score}</strong> /{' '}
              {result.attempt.totalMarks} (
              <strong className="font-mono text-slate-900">{result.attempt.percentage}%</strong>)
            </p>

            {result.certificateEligible && (
              <div className="mx-auto mt-5 inline-flex items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50/90 px-4 py-3 text-sm font-semibold text-brand-800">
                <Award className="h-5 w-5 shrink-0 text-brand-600" />
                All course requirements met! You can now request your certificate for admin confirmation.
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {result.attemptsRemaining > 0 && !result.attempt.passed && (
                <button type="button" onClick={startQuiz} className="btn-primary">
                  <RotateCcw className="h-4 w-4" /> Retake Quiz ({result.attemptsRemaining} left)
                </button>
              )}
              <Link to="/student/certificates" className="btn-primary">
                <Award className="h-4 w-4" /> Go to Certificates
              </Link>
              <Link to="/student/quizzes" className="btn-secondary">
                All Quizzes
              </Link>
            </div>
          </div>

          {result.breakdown?.length > 0 && (
            <div className="card space-y-4 p-6">
              <h3 className="text-base font-extrabold text-slate-900">Answer Review</h3>
              {result.breakdown.map((b, idx) => (
                <div
                  key={b.questionId}
                  className={`rounded-xl border p-4 ${
                    b.isCorrect
                      ? 'border-emerald-200/80 bg-emerald-50/40'
                      : 'border-rose-200/80 bg-rose-50/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">
                      {idx + 1}. {b.questionText}
                    </p>
                    <Badge variant={b.isCorrect ? 'emerald' : 'rose'}>
                      {b.marksAwarded}/{b.maxMarks}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-slate-700">
                    Your answer:{' '}
                    <strong>
                      {b.selectedOptions.length > 0
                        ? b.selectedOptions.map((i) => b.options[i]).join(', ')
                        : 'Not answered'}
                    </strong>
                  </p>
                  {result.showCorrectAnswers && b.correctAnswers && (
                    <p className="mt-1 text-xs text-emerald-800">
                      Correct answer:{' '}
                      <strong>
                        {b.correctAnswers.map((i) => b.options[i]).join(', ')}
                      </strong>
                    </p>
                  )}
                  {b.explanation && (
                    <p className="mt-1.5 text-xs text-slate-600">{b.explanation}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
