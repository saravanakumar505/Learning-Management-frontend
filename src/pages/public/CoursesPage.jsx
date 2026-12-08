import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, BookOpen, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import CourseCard from '../../components/courses/CourseCard';
import { CourseCardSkeleton } from '../../components/common/Skeleton';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import SeoHead from '../../components/common/SeoHead';

export default function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated, refreshUser } = useAuth();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [level, setLevel] = useState(searchParams.get('level') || 'all');
  const [price, setPrice] = useState(searchParams.get('price') || 'all');
  const [rating, setRating] = useState(searchParams.get('rating') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const debouncedSearch = useDebounce(search, 300);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
      if (category !== 'all') params.set('category', category);
      if (level !== 'all') params.set('level', level);
      if (price !== 'all') params.set('price', price);
      if (rating) params.set('rating', rating);
      if (sort) params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '9');

      setSearchParams(params, { replace: true });
      const { data } = await api.get(`/courses?${params.toString()}`);
      setCourses(data.data || []);
      setMeta(data.meta || { total: 0, totalPages: 1 });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load courses'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, level, price, rating, sort, page, setSearchParams]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const wishlistIds = new Set(
    (user?.wishlist || []).map((w) => (typeof w === 'string' ? w : w._id))
  );

  const handleToggleWishlist = async (courseId) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save courses to your wishlist.');
      return;
    }
    try {
      const { data } = await api.post(`/auth/wishlist/${courseId}`);
      toast.success(data.message);
      await refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setLevel('all');
    setPrice('all');
    setRating('');
    setSort('popular');
    setPage(1);
  };

  return (
    <div className="min-h-[75vh] bg-[#F4EFEA]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead
        title="Courses"
        description="Browse expert-led online courses across web development, data science, UI/UX design, cloud, and cybersecurity."
      />

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Explore Courses</h1>
        <p className="mt-2 text-sm text-slate-600">
          Discover structured, industry-vetted courses designed for practical mastery.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="card mb-8 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by title, skill, or tag..."
              className="input-field pl-10"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="input-field"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setPage(1);
            }}
            className="input-field"
            aria-label="Filter by difficulty"
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="All Levels">Open / All Levels</option>
          </select>

          <select
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              setPage(1);
            }}
            className="input-field"
            aria-label="Filter by price"
          >
            <option value="all">All Prices</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>

          <select
            value={rating}
            onChange={(e) => {
              setRating(e.target.value);
              setPage(1);
            }}
            className="input-field"
            aria-label="Filter by minimum rating"
          >
            <option value="">Any Rating</option>
            <option value="4.5">4.5+ Stars</option>
            <option value="4">4.0+ Stars</option>
            <option value="3">3.0+ Stars</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-sm">
          <div className="flex items-center gap-2 text-slate-600">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <span>
              Showing <strong className="text-slate-900">{courses.length}</strong> of{' '}
              <strong className="text-slate-900">{meta.total}</strong> courses
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none"
              aria-label="Sort courses"
            >
              <option value="popular">Sort: Most Popular</option>
              <option value="latest">Sort: Latest Published</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="price_asc">Sort: Price Low to High</option>
              <option value="price_desc">Sort: Price High to Low</option>
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching courses found"
          description="Try adjusting your search keywords or clearing one of the active filters."
          action={
            <button type="button" onClick={resetFilters} className="btn-primary">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                showWishlist
                isWishlisted={wishlistIds.has(course._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={meta.totalPages}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}
      </div>
    </div>
  );
}

