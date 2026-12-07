import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, Eye, ShieldCheck, Award, Users, BookOpen, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/common/SeoHead';
import { getAssetUrl } from '../../utils/formatters';

export default function AboutPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api
      .get('/courses/public-stats')
      .then((res) => setData(res.data.data))
      .catch(() => {});
  }, []);

  const stats = data?.stats || {
    totalStudents: 0,
    totalTrainers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
  };

  return (
    <div>
      <SeoHead
        title="About Us"
        description="Learn about LearnForge LMS mission, vision, academic standards, and featured trainers."
      />

      <section className="border-b border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            About LearnForge
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Empowering structured, verifiable learning for everyone
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
            LearnForge is a full-stack Learning Management System engineered for academic rigor,
            transparent progress tracking, and seamless collaboration between students,
            instructors, and administrators.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="card p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              To make high-impact technical and professional education accessible through
              thoughtfully organized curricula, hands-on assessments, and employer-verifiable
              credentials.
            </p>
          </div>
          <div className="card p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Eye className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">Our Vision</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              A global learning ecosystem where every skill gained is measurable, mentor-guided,
              and backed by transparent academic quality standards.
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Published Courses', value: stats.totalCourses, icon: BookOpen },
            { label: 'Active Students', value: stats.totalStudents, icon: Users },
            { label: 'Verified Trainers', value: stats.totalTrainers, icon: ShieldCheck },
            { label: 'Total Enrollments', value: stats.totalEnrollments, icon: Award },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="card p-5 text-center">
                <Icon className="mx-auto h-6 w-6 text-brand-600" />
                <p className="mt-3 text-2xl font-extrabold text-slate-900">{item.value}+</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{item.label}</p>
              </div>
            );
          })}
        </div>

        {data?.featuredTrainers?.length > 0 && (
          <div className="mt-16">
            <h2 className="text-center text-2xl font-extrabold text-slate-900">
              Meet Our Academic Trainers
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.featuredTrainers.map((t) => (
                <div key={t._id} className="card p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-brand-100">
                      {t.avatar ? (
                        <img
                          src={getAssetUrl(t.avatar)}
                          alt={t.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-bold text-brand-700">
                          {t.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{t.name}</h3>
                      <p className="text-xs font-medium text-brand-600">{t.headline}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{t.bio}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-14 text-center">
          <Link to="/courses" className="btn-primary px-6 py-3">
            Explore Courses <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

