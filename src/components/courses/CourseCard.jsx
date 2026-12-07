import { Link } from 'react-router-dom';
import { Clock, Users, Star, Heart, BookOpen } from 'lucide-react';
import {
  formatPrice,
  formatDuration,
  getAssetUrl,
  FALLBACK_THUMBNAIL,
} from '../../utils/formatters';
import Badge from '../common/Badge';

export default function CourseCard({
  course,
  isWishlisted = false,
  onToggleWishlist,
  showWishlist = false,
}) {
  const thumb = getAssetUrl(course.thumbnail) || FALLBACK_THUMBNAIL;

  return (
    <article className="card group flex flex-col overflow-hidden hover:-translate-y-1 hover:border-brand-200/80 hover:shadow-elevated">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <Link to={`/courses/${course.slug || course._id}`} className="block h-full w-full">
          <img
            src={thumb}
            alt={course.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_THUMBNAIL;
            }}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
        </Link>

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          {course.category?.name && (
            <Badge
              variant="brand"
              className="bg-white/95 shadow-xs backdrop-blur-sm ring-white/60"
            >
              {course.category.name}
            </Badge>
          )}
        </div>

        {showWishlist && onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(course._id);
            }}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm backdrop-blur-sm transition hover:scale-105 hover:text-rose-600"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart
              className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between text-xs font-medium text-slate-500">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {course.level || 'All Levels'}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-bold text-amber-700 ring-1 ring-inset ring-amber-200/70">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {Number(course.averageRating || 0).toFixed(1)}
            <span className="font-normal text-amber-700/70">({course.reviewCount || 0})</span>
          </span>
        </div>

        <Link
          to={`/courses/${course.slug || course._id}`}
          className="line-clamp-2 text-base font-bold leading-snug text-slate-900 transition group-hover:text-brand-600"
        >
          {course.title}
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
          {course.shortDescription}
        </p>

        <div className="mt-4 flex items-center gap-2.5 text-xs text-slate-500">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-[10px] font-bold text-white shadow-xs">
            {course.trainer?.avatar ? (
              <img
                src={getAssetUrl(course.trainer.avatar)}
                alt={course.trainer.name}
                className="h-full w-full object-cover"
              />
            ) : (
              (course.trainer?.name || 'T').charAt(0)
            )}
          </div>
          <span className="truncate font-semibold text-slate-700">
            {course.trainer?.name || 'LearnForge Instructor'}
          </span>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500">
            <div className="flex items-center gap-3 font-medium">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {formatDuration(course.duration)}
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                {course.totalLessons || 0}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {course.enrollmentCount || 0}
              </span>
            </div>
            <span
              className={`rounded-lg px-2 py-0.5 text-sm font-extrabold tabular-nums ${
                !course.price
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-900'
              }`}
            >
              {formatPrice(course.price)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
