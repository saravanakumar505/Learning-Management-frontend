import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  PlayCircle,
  Award,
  ClipboardList,
  HelpCircle,
  Menu,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeleton';
import { getAssetUrl } from '../../utils/formatters';

function getEmbedUrl(url = '') {
  if (!url) return null;
  const ytMatch = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
}

export default function CoursePlayerPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [openSections, setOpenSections] = useState({});
  const [mobileCurriculum, setMobileCurriculum] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [claimingCert, setClaimingCert] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const loadData = useCallback(async () => {
    try {
      const res = await api.get(`/enrollments/${courseId}`);
      const payload = res.data.data;
      setData(payload);

      const sections = payload.curriculum || [];
      const openMap = {};
      sections.forEach((s) => {
        openMap[s._id] = true;
      });
      setOpenSections(openMap);

      const allLessons = sections.flatMap((s) => s.lessons || []);
      if (allLessons.length > 0) {
        const lastId = payload.enrollment?.lastAccessedLesson;
        const found = allLessons.find((l) => l._id === lastId);
        setActiveLessonId((prev) => prev || found?._id || allLessons[0]._id);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'You do not have access to this course.'));
      navigate('/student/courses');
    } finally {
      setLoading(false);
    }
  }, [courseId, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const flatLessons = useMemo(() => {
    if (!data?.curriculum) return [];
    return data.curriculum.flatMap((s) => s.lessons || []);
  }, [data]);

  const activeIndex = flatLessons.findIndex((l) => l._id === activeLessonId);
  const activeLesson = flatLessons[activeIndex] || flatLessons[0] || null;

  const selectLesson = async (lesson) => {
    setActiveLessonId(lesson._id);
    setMobileCurriculum(false);
    try {
      await api.put(`/lessons/${lesson._id}/progress`, { watchedSeconds: lesson.watchedSeconds || 0 });
    } catch (_err) {
      // silent
    }
  };

  const handleToggleComplete = async () => {
    if (!activeLesson) return;
    setToggling(true);
    try {
      const nextState = !activeLesson.isCompleted;
      await api.post(`/lessons/${activeLesson._id}/complete`, {
        completed: nextState,
      });
      toast.success(nextState ? 'Lesson marked completed!' : 'Marked incomplete.');
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setToggling(false);
    }
  };

  const handleClaimCertificate = async () => {
    setClaimingCert(true);
    try {
      const res = await api.post(`/certificates/course/${courseId}`);
      toast.success(
        res.data.message || 'Certificate request submitted! Waiting for admin confirmation.'
      );
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setClaimingCert(false);
    }
  };

  if (loading || !data) return <PageLoader />;

  const { course, enrollment, curriculum, quizzes, assignments, certificate } = data;
  const progress = enrollment?.progress || 0;
  const embedUrl = activeLesson?.videoUrl ? getEmbedUrl(activeLesson.videoUrl) : null;

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-200 p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>Course Progress</span>
          <span className="text-brand-600">{progress}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              progress === 100 ? 'bg-emerald-500' : 'bg-brand-600'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          {enrollment?.completedLessonsCount || 0} of {flatLessons.length} lessons completed
        </p>

        {certificate?.status === 'approved' ? (
          <Link
            to="/student/certificates"
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100"
          >
            <Award className="h-4 w-4" /> View &amp; Download Certificate
          </Link>
        ) : certificate?.status === 'pending' ? (
          <Link
            to="/student/certificates"
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 ring-1 ring-inset ring-amber-200 hover:bg-amber-100"
          >
            <Award className="h-4 w-4" /> Certificate Pending Approval
          </Link>
        ) : certificate?.status === 'rejected' ? (
          <button
            type="button"
            disabled={claimingCert}
            onClick={handleClaimCertificate}
            className="btn-primary mt-3 w-full py-2 text-xs"
          >
            <Award className="h-4 w-4" />
            {claimingCert ? 'Resubmitting Request...' : 'Re-request Certificate'}
          </button>
        ) : progress === 100 ? (
          <button
            type="button"
            disabled={claimingCert}
            onClick={handleClaimCertificate}
            className="btn-primary mt-3 w-full py-2 text-xs"
          >
            <Award className="h-4 w-4" />
            {claimingCert ? 'Submitting Request...' : 'Request Certificate'}
          </button>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {curriculum.map((sec) => {
          const isOpen = Boolean(openSections[sec._id]);
          return (
            <div key={sec._id}>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, [sec._id]: !prev[sec._id] }))
                }
                className="flex w-full items-center justify-between bg-slate-50 px-4 py-3 text-left"
              >
                <span className="text-xs font-bold text-slate-900">{sec.title}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <ul>
                  {(sec.lessons || []).map((l) => {
                    const isActive = activeLesson?._id === l._id;
                    return (
                      <li key={l._id}>
                        <button
                          type="button"
                          onClick={() => selectLesson(l)}
                          className={`flex w-full items-start gap-2.5 px-4 py-3 text-left text-xs transition ${
                            isActive
                              ? 'bg-brand-50 text-brand-700 font-semibold border-l-2 border-brand-600'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {l.isCompleted ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2">{l.title}</p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {l.type} &bull; {l.duration || 10}m
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Top Player Bar */}
      <header className="sticky top-0 z-30 flex h-15 items-center justify-between border-b border-slate-200 bg-slate-900 px-4 text-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/student/courses"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
          <h1 className="truncate text-sm font-bold sm:text-base">{course.title}</h1>
        </div>

        <button
          type="button"
          onClick={() => setMobileCurriculum(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white lg:hidden"
        >
          <Menu className="h-4 w-4" /> Curriculum
        </button>
      </header>

      <div className="flex flex-1 min-w-0">
        {/* Main Lesson Viewer */}
        <main className="flex-1 min-w-0">
          {activeLesson ? (
            <>
              {/* Video / Media Stage */}
              {activeLesson.type === 'video' && activeLesson.videoUrl ? (
                <div className="bg-black">
                  <div className="mx-auto aspect-video max-h-[540px] w-full max-w-5xl">
                    {embedUrl ? (
                      <iframe
                        src={embedUrl}
                        title={activeLesson.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        key={activeLesson._id}
                        src={getAssetUrl(activeLesson.videoUrl)}
                        controls
                        className="h-full w-full bg-black"
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="border-b border-slate-200 bg-white px-4 py-8 sm:px-8">
                  <div className="mx-auto max-w-4xl">
                    <Badge variant="brand" className="uppercase">
                      {activeLesson.type} Lesson
                    </Badge>
                    <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                      {activeLesson.title}
                    </h2>
                    {activeLesson.fileUrl && (
                      <a
                        href={getAssetUrl(activeLesson.fileUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-primary mt-4"
                      >
                        <Download className="h-4 w-4" /> Open / Download Lesson File
                      </a>
                    )}
                    {activeLesson.content && (
                      <div className="mt-6 whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm leading-relaxed text-slate-700">
                        {activeLesson.content}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Lesson Controls & Tabs */}
              <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {activeLesson.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Lesson {activeIndex + 1} of {flatLessons.length} &bull;{' '}
                      {activeLesson.duration || 10} minutes
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={activeIndex <= 0}
                      onClick={() => selectLesson(flatLessons[activeIndex - 1])}
                      className="btn-secondary py-2 px-3 text-xs"
                    >
                      <ChevronLeft className="h-4 w-4" /> Previous
                    </button>

                    <button
                      type="button"
                      disabled={toggling}
                      onClick={handleToggleComplete}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                        activeLesson.isCompleted
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-brand-600 text-white hover:bg-brand-700'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {activeLesson.isCompleted ? 'Completed' : 'Mark as Completed'}
                    </button>

                    <button
                      type="button"
                      disabled={activeIndex >= flatLessons.length - 1}
                      onClick={() => selectLesson(flatLessons[activeIndex + 1])}
                      className="btn-secondary py-2 px-3 text-xs"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Sub Tabs */}
                <div className="mt-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                  {[
                    { id: 'overview', label: 'Lesson Notes & Resources', icon: FileText },
                    { id: 'quizzes', label: `Quizzes (${quizzes?.length || 0})`, icon: HelpCircle },
                    {
                      id: 'assignments',
                      label: `Assignments (${assignments?.length || 0})`,
                      icon: ClipboardList,
                    },
                  ].map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                          activeTab === t.id
                            ? 'bg-brand-50 text-brand-700'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="h-4 w-4" /> {t.label}
                      </button>
                    );
                  })}
                </div>

                {activeTab === 'overview' && (
                  <div className="mt-5 space-y-5">
                    {activeLesson.description && (
                      <div className="card p-5">
                        <h3 className="text-sm font-bold text-slate-900">About this lesson</h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {activeLesson.description}
                        </p>
                      </div>
                    )}

                    {activeLesson.type === 'video' && activeLesson.content && (
                      <div className="card p-5">
                        <h3 className="text-sm font-bold text-slate-900">Key Takeaways</h3>
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                          {activeLesson.content}
                        </p>
                      </div>
                    )}

                    {activeLesson.resources?.length > 0 && (
                      <div className="card p-5">
                        <h3 className="text-sm font-bold text-slate-900">
                          Downloadable Resources
                        </h3>
                        <ul className="mt-3 space-y-2">
                          {activeLesson.resources.map((resItem, idx) => (
                            <li key={resItem._id || idx}>
                              <a
                                href={getAssetUrl(resItem.url)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                              >
                                <Download className="h-3.5 w-3.5" />
                                {resItem.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'quizzes' && (
                  <div className="mt-5 space-y-3">
                    {quizzes?.length === 0 ? (
                      <p className="text-sm text-slate-500">No quizzes in this course yet.</p>
                    ) : (
                      quizzes.map((q) => (
                        <div
                          key={q._id}
                          className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-slate-900">{q.title}</h3>
                              {q.passed && <Badge variant="emerald">Passed</Badge>}
                              {q.isRequired && <Badge variant="brand">Required</Badge>}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {q.questionCount} questions &bull; {q.timeLimit} min &bull; Pass:{' '}
                              {q.passingPercentage}% &bull; Attempts: {q.attemptsUsed}/
                              {q.maxAttempts}
                            </p>
                          </div>
                          <Link to={`/student/quizzes/${q._id}`} className="btn-primary text-xs">
                            <PlayCircle className="h-4 w-4" />
                            {q.attemptsUsed > 0 ? 'View / Retake Quiz' : 'Start Quiz'}
                          </Link>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'assignments' && (
                  <div className="mt-5 space-y-3">
                    {assignments?.length === 0 ? (
                      <p className="text-sm text-slate-500">No assignments in this course yet.</p>
                    ) : (
                      assignments.map((a) => (
                        <div
                          key={a._id}
                          className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-slate-900">{a.title}</h3>
                              <Badge variant={a.submission ? 'emerald' : 'amber'}>
                                {a.submission?.status === 'evaluated'
                                  ? `Graded: ${a.submission.marks}/${a.maxMarks}`
                                  : a.submission
                                  ? 'Submitted'
                                  : 'Pending'}
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs text-slate-600">{a.description}</p>
                          </div>
                          <Link to="/student/assignments" className="btn-secondary text-xs shrink-0">
                            Open Assignment
                          </Link>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-10 text-center text-sm text-slate-500">
              No lessons have been published in this course yet.
            </div>
          )}
        </main>

        {/* Desktop Curriculum Sidebar */}
        <aside className="hidden lg:block lg:w-80 xl:w-96 shrink-0 border-l border-slate-200 bg-white">
          <div className="sticky top-15 h-[calc(100vh-3.75rem)]">{sidebarContent}</div>
        </aside>
      </div>

      {/* Mobile Curriculum Drawer */}
      {mobileCurriculum && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileCurriculum(false)}
          />
          <div className="relative z-10 flex w-80 max-w-[90vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <span className="text-sm font-bold text-slate-900">Course Curriculum</span>
              <button
                type="button"
                onClick={() => setMobileCurriculum(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{sidebarContent}</div>
          </div>
        </div>
      )}
    </div>
  );
}

