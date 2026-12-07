import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import CourseCard from '../../components/courses/CourseCard';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';

export default function StudentWishlistPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { refreshUser } = useAuth();

  const loadWishlist = async () => {
    try {
      const res = await api.get('/auth/wishlist');
      setCourses(res.data.data || []);
    } catch (_err) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleToggle = async (courseId) => {
    try {
      const res = await api.post(`/auth/wishlist/${courseId}`);
      toast.success(res.data.message);
      setCourses((prev) => prev.filter((c) => c._id !== courseId));
      await refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Saved Wishlist</h2>
        <p className="mt-1 text-sm text-slate-500">
          Courses you have bookmarked to enroll in later.
        </p>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Browse courses and click the heart icon to save interesting tracks here."
          action={
            <Link to="/courses" className="btn-primary">
              Browse Courses
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <CourseCard
              key={c._id}
              course={c}
              showWishlist
              isWishlisted
              onToggleWishlist={handleToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

