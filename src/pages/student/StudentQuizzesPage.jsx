import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Clock, PlayCircle } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';

export default function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/quizzes')
      .then((res) => setQuizzes(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">My Quizzes</h2>
        <p className="mt-1 text-sm text-slate-500">
          Complete assessments across your enrolled courses to test mastery and earn certificates.
        </p>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No quizzes available"
          description="Enroll in courses with quizzes to see assessments here."
          action={
            <Link to="/courses" className="btn-primary">
              Browse Courses
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {quizzes.map((q) => (
            <div key={q._id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="brand">{q.course?.title}</Badge>
                  {q.passed ? (
                    <Badge variant="emerald">Passed ({q.bestScore}%)</Badge>
                  ) : q.attemptsUsed > 0 ? (
                    <Badge variant="amber">Best: {q.bestScore}%</Badge>
                  ) : (
                    <Badge variant="slate">Not Attempted</Badge>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-bold text-slate-900">{q.title}</h3>
                {q.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{q.description}</p>
                )}

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span>{q.questionCount} questions</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {q.timeLimit} min
                  </span>
                  <span>Pass: {q.passingPercentage}%</span>
                  <span>
                    Attempts: {q.attemptsUsed}/{q.maxAttempts}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <Link to={`/student/quizzes/${q._id}`} className="btn-primary w-full">
                  <PlayCircle className="h-4 w-4" />
                  {q.attemptsUsed > 0 ? 'Open / Retake Quiz' : 'Start Quiz'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

