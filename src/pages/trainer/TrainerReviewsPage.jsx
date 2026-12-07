import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import api from '../../services/api';
import StarRating from '../../components/common/StarRating';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function TrainerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/trainer/reviews')
      .then((res) => setReviews(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Student Reviews</h2>
        <p className="mt-1 text-sm text-slate-500">
          Feedback submitted by enrolled learners across your courses.
        </p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews yet"
          description="Student ratings and feedback on your courses will appear here."
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r._id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{r.student?.name}</p>
                  <p className="text-xs font-medium text-brand-600">{r.course?.title}</p>
                </div>
                <div className="text-right">
                  <StarRating rating={r.rating} />
                  <p className="mt-0.5 text-xs text-slate-400">{formatDate(r.createdAt)}</p>
                </div>
              </div>
              {r.title && (
                <p className="mt-3 text-sm font-semibold text-slate-800">{r.title}</p>
              )}
              <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

