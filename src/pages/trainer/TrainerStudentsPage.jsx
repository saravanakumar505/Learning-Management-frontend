import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import api from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function TrainerStudentsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/trainer/courses')
      .then((res) => setCourses(res.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = selectedCourse ? `?courseId=${selectedCourse}` : '';
    api
      .get(`/trainer/students${q}`)
      .then((res) => setEnrollments(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCourse]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Enrolled Students</h2>
          <p className="mt-1 text-sm text-slate-500">
            Track learner progress across your courses.
          </p>
        </div>

        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="input-field sm:w-64"
        >
          <option value="">All My Courses</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <PageLoader />
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No enrolled students found"
          description="Once students enroll in your published courses, their progress appears here."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Progress</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Enrolled</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enrollments.map((enr) => (
                  <tr key={enr._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{enr.student?.name}</p>
                      <p className="text-xs text-slate-500">{enr.student?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{enr.course?.title}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-brand-600"
                            style={{ width: `${enr.progress || 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-700">
                          {enr.progress || 0}%
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusBadgeVariant(enr.status)} className="capitalize">
                        {enr.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(enr.enrolledAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

