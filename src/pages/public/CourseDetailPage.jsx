import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Clock,
  Users,
  Globe,
  BarChart,
  CheckCircle2,
  PlayCircle,
  FileText,
  Lock,
  ChevronDown,
  Heart,
  ShieldCheck,
  Award,
  CreditCard,
  Trash2,
  Edit3,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import StarRating from '../../components/common/StarRating';
import Modal from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeleton';
import SeoHead from '../../components/common/SeoHead';
import {
  formatPrice,
  formatDuration,
  formatDate,
  getAssetUrl,
  FALLBACK_THUMBNAIL,
} from '../../utils/formatters';

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshUser } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openSections, setOpenSections] = useState({});
  const [enrolling, setEnrolling] = useState(false);

  // Payment modal state
  const [paymentModal, setPaymentModal] = useState(null);
  const [verifyingPay, setVerifyingPay] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadCourse = useCallback(async () => {
    try {
      const res = await api.get(`/courses/${id}`);
      setData(res.data.data);
      const initialOpen = {};
      (res.data.data.curriculum || []).forEach((s, idx) => {
        initialOpen[s._id] = idx === 0;
      });
      setOpenSections(initialOpen);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Course not found'));
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  if (loading || !data) return <PageLoader />;

  const { course, curriculum, quizzes, reviews, isEnrolled } = data;
  const isOwner = user && course.trainer?._id === user._id;
  const wishlistIds = new Set(
    (user?.wishlist || []).map((w) => (typeof w === 'string' ? w : w._id))
  );
  const isWishlisted = wishlistIds.has(course._id);
  const myReview = user
    ? reviews.find((r) => r.student?._id === user._id)
    : null;

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/courses/${id}` } } });
      return;
    }

    if (isEnrolled || isOwner) {
      navigate(`/learn/${course._id}`);
      return;
    }

    if (course.price > 0) {
      setEnrolling(true);
      try {
        const res = await api.post('/payments/create-order', {
          courseId: course._id,
        });
        setPaymentModal(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setEnrolling(false);
      }
      return;
    }

    setEnrolling(true);
    try {
      await api.post(`/enrollments/${course._id}`);
      toast.success('Enrolled successfully! Launching course player...');
      navigate(`/learn/${course._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setEnrolling(false);
    }
  };

  const handleConfirmTestPayment = async () => {
    if (!paymentModal?.demoCheckoutPayload) return;
    setVerifyingPay(true);
    try {
      await api.post('/payments/verify', paymentModal.demoCheckoutPayload);
      toast.success('Payment verified! You are now enrolled.');
      setPaymentModal(null);
      navigate(`/learn/${course._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Payment verification failed'));
    } finally {
      setVerifyingPay(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Sign in to add courses to your wishlist.');
      return;
    }
    try {
      const res = await api.post(`/auth/wishlist/${course._id}`);
      toast.success(res.data.message);
      await refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (reviewComment.trim().length < 5) {
      return toast.error('Please write at least 5 characters.');
    }
    setSubmittingReview(true);
    try {
      if (editingReviewId) {
        await api.put(`/reviews/${editingReviewId}`, {
          rating,
          title: reviewTitle,
          comment: reviewComment,
        });
        toast.success('Review updated!');
        setEditingReviewId(null);
      } else {
        await api.post(`/courses/${course._id}/submit-review`, {
          rating,
          title: reviewTitle,
          comment: reviewComment,
        });
        toast.success('Review submitted!');
      }
      setReviewTitle('');
      setReviewComment('');
      setRating(5);
      await loadCourse();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Review deleted.');
      await loadCourse();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const startEditReview = (rev) => {
    setEditingReviewId(rev._id);
    setRating(rev.rating);
    setReviewTitle(rev.title || '');
    setReviewComment(rev.comment);
  };

  return (
    <div>
      <SeoHead title={course.title} description={course.shortDescription} />

      {/* Course Header Banner */}
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                {course.category?.name && (
                  <Badge variant="brand" className="bg-brand-500/20 text-brand-200 ring-brand-400/30">
                    {course.category.name}
                  </Badge>
                )}
                <Badge variant="slate" className="bg-slate-800 text-slate-200 ring-slate-700">
                  {course.level}
                </Badge>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                {course.title}
              </h1>
              <p className="mt-3 text-base text-slate-300">{course.shortDescription}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
                  {Number(course.averageRating || 0).toFixed(1)}
                  <StarRating rating={course.averageRating} />
                  <span className="font-normal text-slate-400">
                    ({course.reviewCount || 0} reviews)
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-slate-400" />
                  {course.enrollmentCount || 0} students enrolled
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {formatDuration(course.duration)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-slate-400" />
                  {course.language || 'English'}
                </span>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-sm font-bold text-white">
                  {course.trainer?.avatar ? (
                    <img
                      src={getAssetUrl(course.trainer.avatar)}
                      alt={course.trainer.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    course.trainer?.name?.charAt(0)
                  )}
                </div>
                <div>
                  <p className="text-xs text-slate-400">Created by</p>
                  <p className="text-sm font-bold text-white">{course.trainer?.name}</p>
                </div>
              </div>
            </div>

            {/* Enrollment Card */}
            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl">
                <img
                  src={getAssetUrl(course.thumbnail) || FALLBACK_THUMBNAIL}
                  alt={course.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_THUMBNAIL;
                  }}
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="p-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {formatPrice(course.price)}
                    </span>
                    {course.price === 0 && <Badge variant="emerald">Free Access</Badge>}
                  </div>

                  <div className="mt-5 flex gap-2">
                    <button
                      type="button"
                      disabled={enrolling}
                      onClick={handleEnroll}
                      className="btn-primary flex-1 py-3"
                    >
                      {enrolling
                        ? 'Processing...'
                        : isEnrolled
                        ? 'Continue Learning'
                        : isOwner
                        ? 'Preview Course Player'
                        : course.price > 0
                        ? 'Buy & Enroll Now'
                        : 'Enroll for Free'}
                    </button>
                    {!isOwner && (
                      <button
                        type="button"
                        onClick={handleToggleWishlist}
                        className="btn-secondary px-3"
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          className={`h-5 w-5 ${
                            isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    <li className="flex items-center gap-2">
                      <PlayCircle className="h-4 w-4 text-brand-600" />
                      {course.totalLessons || 0} structured lessons ({formatDuration(course.duration)})
                    </li>
                    <li className="flex items-center gap-2">
                      <BarChart className="h-4 w-4 text-brand-600" />
                      {quizzes?.length || 0} graded quiz assessment{quizzes?.length === 1 ? '' : 's'}
                    </li>
                    <li className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-brand-600" />
                      Verifiable PDF certificate of completion
                    </li>
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-brand-600" />
                      Full lifetime course access
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Body */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {/* Learning Objectives */}
            {course.learningObjectives?.length > 0 && (
              <div className="card p-6">
                <h2 className="text-xl font-bold text-slate-900">What you will learn</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {course.learningObjectives.map((obj, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600" />
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Full Description */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-slate-900">Course Overview</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {course.description}
              </p>

              {(course.prerequisites?.length > 0 || course.requirements?.length > 0) && (
                <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2">
                  {course.prerequisites?.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Prerequisites</h3>
                      <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-600">
                        {course.prerequisites.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {course.requirements?.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Requirements</h3>
                      <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-600">
                        {course.requirements.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Curriculum */}
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Course Curriculum</h2>
                <span className="text-xs font-semibold text-slate-500">
                  {curriculum.length} sections &bull; {course.totalLessons || 0} lessons
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {curriculum.map((section) => {
                  const open = Boolean(openSections[section._id]);
                  return (
                    <div
                      key={section._id}
                      className="overflow-hidden rounded-xl border border-slate-200"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenSections((prev) => ({
                            ...prev,
                            [section._id]: !prev[section._id],
                          }))
                        }
                        className="flex w-full items-center justify-between bg-slate-50 px-4 py-3.5 text-left"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">{section.title}</p>
                          <p className="text-xs text-slate-500">
                            {section.lessons.length} lesson{section.lessons.length === 1 ? '' : 's'}
                          </p>
                        </div>
                        <ChevronDown
                          className={`h-4.5 w-4.5 text-slate-500 transition ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {open && (
                        <ul className="divide-y divide-slate-100 bg-white">
                          {section.lessons.map((lesson) => (
                            <li
                              key={lesson._id}
                              className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {lesson.type === 'video' ? (
                                  <PlayCircle className="h-4 w-4 shrink-0 text-brand-600" />
                                ) : (
                                  <FileText className="h-4 w-4 shrink-0 text-slate-500" />
                                )}
                                <span className="truncate text-slate-700">{lesson.title}</span>
                                {lesson.isPreview && (
                                  <Badge variant="emerald">Preview</Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2 shrink-0 text-xs text-slate-500">
                                <span>{lesson.duration || 10}m</span>
                                {lesson.locked && <Lock className="h-3.5 w-3.5 text-slate-400" />}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trainer Bio */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-slate-900">Your Instructor</h2>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-brand-100">
                  {course.trainer?.avatar ? (
                    <img
                      src={getAssetUrl(course.trainer.avatar)}
                      alt={course.trainer.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg font-bold text-brand-700">
                      {course.trainer?.name?.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {course.trainer?.name}
                  </h3>
                  {course.trainer?.headline && (
                    <p className="text-xs font-semibold text-brand-600">
                      {course.trainer.headline}
                    </p>
                  )}
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {course.trainer?.bio ||
                      'Experienced educator passionate about practical, career-ready training.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Student Reviews */}
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">
                  Student Reviews ({course.reviewCount || 0})
                </h2>
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <StarRating rating={course.averageRating} />
                  <span>{Number(course.averageRating || 0).toFixed(1)}</span>
                </div>
              </div>

              {isEnrolled && (!myReview || editingReviewId) && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                >
                  <p className="text-sm font-bold text-slate-900">
                    {editingReviewId ? 'Edit your review' : 'Leave a review'}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-600">Rating:</span>
                    <StarRating
                      rating={rating}
                      interactive
                      size="lg"
                      onChange={setRating}
                    />
                  </div>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Review headline (optional)"
                    className="input-field"
                  />
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience with this course..."
                    className="input-field"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="btn-primary py-2"
                    >
                      {submittingReview
                        ? 'Saving...'
                        : editingReviewId
                        ? 'Update Review'
                        : 'Submit Review'}
                    </button>
                    {editingReviewId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingReviewId(null);
                          setReviewTitle('');
                          setReviewComment('');
                        }}
                        className="btn-secondary py-2"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}

              <div className="mt-6 divide-y divide-slate-100">
                {reviews.length === 0 ? (
                  <p className="py-4 text-sm text-slate-500">
                    No reviews yet. Be the first enrolled student to review this course!
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev._id} className="py-4 first:pt-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {rev.student?.name}
                            </span>
                            <StarRating rating={rev.rating} />
                          </div>
                          <p className="text-xs text-slate-400">
                            {formatDate(rev.createdAt)}
                          </p>
                        </div>

                        {user && rev.student?._id === user._id && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditReview(rev)}
                              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                              title="Edit review"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(rev._id)}
                              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              title="Delete review"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>
                      {rev.title && (
                        <p className="mt-2 text-sm font-semibold text-slate-800">
                          {rev.title}
                        </p>
                      )}
                      <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Tags & Quizzes Preview */}
          <div className="space-y-6 lg:col-span-4">
            {quizzes?.length > 0 && (
              <div className="card p-5">
                <h3 className="text-base font-bold text-slate-900">Included Assessments</h3>
                <ul className="mt-3 space-y-2.5">
                  {quizzes.map((q) => (
                    <li
                      key={q._id}
                      className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                    >
                      <p className="font-bold text-slate-900">{q.title}</p>
                      <p className="mt-1 text-slate-500">
                        {q.questionCount} questions &bull; {q.timeLimit} mins &bull; Pass:{' '}
                        {q.passingPercentage}%
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {course.tags?.length > 0 && (
              <div className="card p-5">
                <h3 className="text-base font-bold text-slate-900">Skills Covered</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {course.tags.map((tag) => (
                    <Link
                      key={tag}
                      to={`/courses?search=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:border-brand-300 hover:text-brand-600"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Razorpay Test Checkout Modal */}
      <Modal
        isOpen={Boolean(paymentModal)}
        onClose={() => setPaymentModal(null)}
        title="Complete Course Checkout (Razorpay Test Mode)"
      >
        {paymentModal && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Course</p>
              <p className="mt-1 font-bold text-slate-900">{paymentModal.courseTitle}</p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="text-sm text-slate-600">Total Payable</span>
                <span className="text-xl font-extrabold text-brand-600">
                  {formatPrice(paymentModal.displayAmount)}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 text-xs text-brand-900">
              <div className="flex items-center gap-2 font-bold">
                <CreditCard className="h-4 w-4 text-brand-600" />
                Razorpay Sandbox Verification
              </div>
              <p className="mt-1.5 leading-relaxed text-brand-800">
                Order ID: <code className="font-mono">{paymentModal.orderId}</code>. Clicking
                confirm below submits a cryptographically signed HMAC-SHA256 payment payload to
                our backend for verification before activating enrollment.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModal(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={verifyingPay}
                onClick={handleConfirmTestPayment}
                className="btn-primary"
              >
                {verifyingPay
                  ? 'Verifying Signature...'
                  : `Pay ${formatPrice(paymentModal.displayAmount)} (Test)`}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

