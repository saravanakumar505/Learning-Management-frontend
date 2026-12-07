import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  BookOpen,
  Users,
  Award,
  CheckCircle2,
  ShieldCheck,
  Clock,
  PlayCircle,
  Code2,
  BarChart3,
  Palette,
  Cloud,
  Briefcase,
  ChevronDown,
  Star,
  Sparkles,
  FileCheck2,
  GraduationCap,
} from 'lucide-react';
import api from '../../services/api';
import CourseCard from '../../components/courses/CourseCard';
import { CourseCardSkeleton } from '../../components/common/Skeleton';
import SeoHead from '../../components/common/SeoHead';
import { getAssetUrl } from '../../utils/formatters';

const CATEGORY_ICONS = {
  Code2,
  BarChart3,
  Palette,
  Cloud,
  ShieldCheck,
  Briefcase,
  BookOpen,
};

const FAQS = [
  {
    q: 'How do I enroll in a course on LearnForge?',
    a: 'Create a free student account, browse the course catalog, and click Enroll Now on any free course for instant access—or complete secure Razorpay checkout for paid tracks.',
  },
  {
    q: 'How are course completion certificates earned and verified?',
    a: 'Once you complete all course lessons and pass required quizzes, you can submit a certificate request from your dashboard. After admin confirmation, your downloadable PDF certificate and unique verification link unlock immediately.',
  },
  {
    q: 'Can I teach and publish my own courses?',
    a: 'Yes! Apply to become a trainer during registration or from your student profile. Once approved by our academic team, you get full access to the Course Builder, Quiz Creator, and Assignment Grader.',
  },
  {
    q: 'Are quizzes and assignments evaluated fairly?',
    a: 'Quizzes are graded automatically on our backend server with configurable timers and attempt limits, while assignments are personally reviewed by your course trainer with detailed marks and feedback.',
  },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [publicData, setPublicData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const [courseRes, catRes, statsRes] = await Promise.all([
          api.get('/courses?limit=6&sort=popular'),
          api.get('/categories'),
          api.get('/courses/public-stats'),
        ]);
        setCourses(courseRes.data.data || []);
        setCategories(catRes.data.data || []);
        setPublicData(statsRes.data.data || null);
      } catch (_err) {
        // handled gracefully
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/courses?search=${encodeURIComponent(q)}` : '/courses');
  };

  const stats = publicData?.stats || {
    totalStudents: 0,
    totalTrainers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
  };

  return (
    <div>
      <SeoHead
        title="Home"
        description="Advance your career with expert-led online courses, interactive quizzes, assignments, and verifiable certificates on LearnForge LMS."
      />

      {/* 1. Modern Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-mesh-hero">
        <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-80" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-xs backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-brand-500" />
                Trusted by learners, trainers &amp; modern institutions
              </div>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                Master job-ready skills with{' '}
                <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                  structured online learning
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Learn from vetted industry practitioners through HD video lessons, hands-on
                assignments, graded quizzes, real-time progress tracking, and verified
                completion certificates.
              </p>

              {/* 2. Search Courses Bar */}
              <form
                onSubmit={handleSearch}
                className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center max-w-xl"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search MERN, UI/UX, Python, Cloud..."
                    className="input-field py-3 pl-10 pr-4 shadow-sm"
                  />
                </div>
                <button type="submit" className="btn-primary py-3 px-6 shrink-0">
                  Search Courses
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link to="/courses" className="btn-secondary">
                  Browse All Courses <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  Apply as a Trainer &rarr;
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Free & paid courses
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Verified PDF certificates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Real-time progress sync
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80"
                    alt="Learners collaborating on modern online courses"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-0 sm:absolute sm:-bottom-6 sm:left-4 sm:right-4">
                  <div className="rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-md backdrop-blur-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Award className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">Verified Certs</p>
                        <p className="text-xs text-slate-500">Instant PDF & ID check</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-md backdrop-blur-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                        <PlayCircle className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {stats.totalCourses}+ Courses
                        </p>
                        <p className="text-xs text-slate-500">Expert-curated tracks</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Explore Domains
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Featured Learning Categories
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            View all courses <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.icon] || BookOpen;
            return (
              <Link
                key={cat._id}
                to={`/courses?category=${cat.slug}`}
                className="card group flex items-start gap-4 p-5 transition hover:border-brand-300 hover:shadow-md"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 group-hover:text-brand-600">
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                    {cat.description}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-brand-600">
                    {cat.courseCount || 0} published course{cat.courseCount === 1 ? '' : 's'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Popular Courses */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Top Rated Curriculum
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Popular Courses
              </h2>
            </div>
            <Link to="/courses" className="btn-secondary">
              Explore Full Catalog <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <CourseCardSkeleton key={i} />)
              : courses.map((course) => <CourseCard key={course._id} course={course} />)}
          </div>
        </div>
      </section>

      {/* 5. Why Choose LearnForge */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Built For Outcomes
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Why Learners & Institutions Choose LearnForge
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Admin-Vetted Quality',
              desc: 'Every published course goes through structured curriculum review and approval before going live.',
            },
            {
              icon: FileCheck2,
              title: 'Quizzes & Real Assignments',
              desc: 'Reinforce knowledge with timed assessments graded on the server and trainer-reviewed project submissions.',
            },
            {
              icon: Clock,
              title: 'Self-Paced Progress Sync',
              desc: 'Resume right from your last watched lesson across desktop, tablet, or mobile with live completion metrics.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. How Learning Works */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Simple 4-Step Flow
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              How Learning Works
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Choose Your Track',
                desc: 'Filter courses by category, difficulty, ratings, and free or paid options.',
              },
              {
                step: '02',
                title: 'Watch & Practice',
                desc: 'Stream lessons, download study resources, and mark completed modules.',
              },
              {
                step: '03',
                title: 'Pass Assessments',
                desc: 'Complete timed quizzes and submit practical assignments for feedback.',
              },
              {
                step: '04',
                title: 'Earn Certificate',
                desc: 'Download your official PDF certificate with a public verification link.',
              },
            ].map((s) => (
              <div key={s.step} className="rounded-xl border border-slate-200 bg-slate-50/70 p-6">
                <span className="text-xs font-extrabold tracking-widest text-brand-600">
                  STEP {s.step}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Statistics Banner */}
      <section className="relative overflow-hidden bg-[#0B1120] py-16 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.22),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 text-center">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-sm">
              <p className="text-3xl font-extrabold tracking-tight sm:text-4xl tabular-nums">{stats.totalCourses}+</p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">Published Courses</p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-sm">
              <p className="text-3xl font-extrabold tracking-tight sm:text-4xl tabular-nums">{stats.totalTrainers}+</p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">Verified Trainers</p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-sm">
              <p className="text-3xl font-extrabold tracking-tight sm:text-4xl tabular-nums">{stats.totalStudents}+</p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">Active Students</p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-sm">
              <p className="text-3xl font-extrabold tracking-tight sm:text-4xl tabular-nums">{stats.totalEnrollments}+</p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">Course Enrollments</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Featured Trainers */}
      {publicData?.featuredTrainers?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Learn From The Best
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Featured Trainers
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {publicData.featuredTrainers.map((t) => (
              <div key={t._id} className="card p-6 text-center">
                <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-brand-100 bg-brand-50">
                  {t.avatar ? (
                    <img
                      src={getAssetUrl(t.avatar)}
                      alt={t.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xl font-bold text-brand-600">
                      {t.name?.charAt(0)}
                    </div>
                  )}
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{t.name}</h3>
                <p className="mt-1 text-xs font-medium text-brand-600">{t.headline}</p>
                <p className="mt-3 line-clamp-2 text-sm text-slate-600">{t.bio}</p>
                <div className="mt-4 flex items-center justify-center gap-4 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-brand-600" />
                    {t.courseCount} courses
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-brand-600" />
                    {t.studentCount} learners
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {t.rating}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 9. Student Testimonials */}
      {publicData?.testimonials?.length > 0 && (
        <section className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Verified Learner Reviews
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                What Our Students Say
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {publicData.testimonials.slice(0, 3).map((rev) => (
                <div key={rev._id} className="card flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    {rev.title && (
                      <h4 className="mt-3 text-sm font-bold text-slate-900">
                        {rev.title}
                      </h4>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                    <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                      {rev.student?.avatar ? (
                        <img
                          src={getAssetUrl(rev.student.avatar)}
                          alt={rev.student.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        rev.student?.name?.charAt(0) || 'S'
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {rev.student?.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {rev.course?.title}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. FAQ Section */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Common Questions
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-slate-900 hover:bg-slate-50"
                >
                  <span className="text-sm sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`h-4.5 w-4.5 shrink-0 text-slate-500 transition ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 11. Call To Action */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 px-6 py-14 text-center text-white shadow-xl sm:px-12">
          <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="relative">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <GraduationCap className="h-6 w-6 text-brand-200" />
            </div>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Ready to accelerate your learning journey?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
              Join thousands of students mastering engineering, design, data science, and
              leadership on LearnForge.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/register"
                className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-md transition hover:bg-brand-50"
              >
                Get Started Free
              </Link>
              <Link
                to="/courses"
                className="rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                Browse Courses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

