import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16 text-center">
      <SeoHead title="404 Not Found" />
      <div className="max-w-md">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-5 text-xs font-extrabold uppercase tracking-widest text-brand-600">
          Error 404
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <Link to="/courses" className="btn-secondary">
            Browse Courses
          </Link>
        </div>
      </div>
    </div>
  );
}

