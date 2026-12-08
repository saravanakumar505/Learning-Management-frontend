import { Link } from 'react-router-dom';
import { Star, Heart } from 'lucide-react';
import {
  formatPrice,
  formatDuration,
  getAssetUrl,
  FALLBACK_THUMBNAIL,
} from '../../utils/formatters';

const getCardBadge = (course) => {
  if (course.isFeatured) {
    return {
      label: 'Bestseller',
      classes: 'bg-indigo-50/95 text-indigo-700 ring-1 ring-indigo-200/70',
    };
  }
  if (!course.price || Number(course.price) === 0) {
    return {
      label: 'Free Course',
      classes: 'bg-emerald-50/95 text-emerald-700 ring-1 ring-emerald-200/70',
    };
  }
  if (course.level === 'Advanced') {
    return {
      label: 'Hot Item',
      classes: 'bg-rose-50/95 text-rose-600 ring-1 ring-rose-200/70',
    };
  }
  if (course.level === 'Beginner') {
    return {
      label: 'Popular',
      classes: 'bg-amber-50/95 text-amber-700 ring-1 ring-amber-200/70',
    };
  }
  return {
    label: course.level || 'Featured',
    classes: 'bg-white/95 text-slate-700 ring-1 ring-slate-200/80',
  };
};

export default function CourseCard({
  course,
  isWishlisted = false,
  onToggleWishlist,
  showWishlist = false,
}) {
  const thumb = getAssetUrl(course.thumbnail) || FALLBACK_THUMBNAIL;
  const courseUrl = `/courses/${course.slug || course._id}`;
  const badge = getCardBadge(course);
  const isFree = !course.price || Number(course.price) === 0;

  return (
    <article className="group flex flex-col rounded-2xl border border-stone-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300/90 hover:shadow-[0_14px_30px_-10px_rgba(15,23,42,0.1)]">
      {/* Thumbnail with Top-Right Pill Badge (Image 2 Style) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-stone-100">
        <Link to={courseUrl} className="block h-full w-full">
          <img
            src={thumb}
            alt={course.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_THUMBNAIL;
            }}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top-Right Status Badge */}
        <span
          className={`pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold tracking-tight shadow-xs backdrop-blur-sm ${badge.classes}`}
        >
          {badge.label}
        </span>

        {/* Top-Left Wishlist Button (Preserves Existing Functionality) */}
        {showWishlist && onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(course._id);
            }}
            className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-xs backdrop-blur-sm transition hover:scale-105 hover:text-rose-600"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart
              className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
            />
          </button>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        {/* Category + Star Rating Row */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate font-medium text-slate-400">
            {course.category?.name || course.level || 'General'}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-slate-800 tabular-nums">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {Number(course.averageRating || 0).toFixed(1)}
          </span>
        </div>

        {/* Course Title */}
        <Link
          to={courseUrl}
          className="mt-1 line-clamp-2 text-[15px] font-bold leading-snug text-slate-900 transition group-hover:text-brand-600"
        >
          {course.title}
        </Link>

        {/* Instructor & Compact Meta */}
        <div className="mt-4 flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <p className="truncate">
            By{' '}
            <span className="font-semibold text-slate-700">
              {course.trainer?.name || 'LearnForge Instructor'}
            </span>
          </p>
          <span className="shrink-0 text-[10px] font-medium text-slate-400">
            {formatDuration(course.duration)} · {course.totalLessons || 0} lessons
          </span>
        </div>

        {/* Price + Outlined Pill CTA Row */}
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2 border-t border-stone-100 pt-2.5">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-lg font-extrabold tracking-tight text-slate-900 tabular-nums">
                {formatPrice(course.price)}
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                {isFree ? 'FREE ACCESS' : 'PAY ONCE'}
              </span>
            </div>

            <Link
              to={courseUrl}
              className="shrink-0 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
            >
              View Course
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
