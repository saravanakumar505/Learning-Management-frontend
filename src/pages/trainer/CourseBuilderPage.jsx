import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Edit3,
  ArrowUp,
  ArrowDown,
  PlayCircle,
  FileText,
  Send,
  Globe,
  Eye,
  Upload,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeleton';

const EMPTY_LESSON = {
  title: '',
  description: '',
  type: 'video',
  videoUrl: '',
  content: '',
  duration: 15,
  isPreview: false,
};

export default function CourseBuilderPage() {
  const { id: courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [lessonModal, setLessonModal] = useState(null); // { sectionId, lesson? }
  const [lessonForm, setLessonForm] = useState(EMPTY_LESSON);
  const [resourceFile, setResourceFile] = useState(null);
  const [savingLesson, setSavingLesson] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [courseRes, secRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/sections/course/${courseId}`),
      ]);
      setCourse(courseRes.data.data.course);
      setSections(secRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAddSection = async (e) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    try {
      await api.post(`/sections/course/${courseId}`, { title: newSectionTitle.trim() });
      setNewSectionTitle('');
      toast.success('Section added.');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteSection = async (secId) => {
    if (!window.confirm('Delete this section and all lessons inside it?')) return;
    try {
      await api.delete(`/sections/${secId}`);
      toast.success('Section removed.');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const moveSection = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setSections(copy);
    try {
      await api.put(`/sections/course/${courseId}/reorder`, {
        orderedIds: copy.map((s) => s._id),
      });
    } catch (err) {
      toast.error(getErrorMessage(err));
      await loadAll();
    }
  };

  const openNewLesson = (sectionId) => {
    setLessonForm(EMPTY_LESSON);
    setResourceFile(null);
    setLessonModal({ sectionId, lesson: null });
  };

  const openEditLesson = (sectionId, lesson) => {
    setLessonForm({
      title: lesson.title || '',
      description: lesson.description || '',
      type: lesson.type || 'video',
      videoUrl: lesson.videoUrl || '',
      content: lesson.content || '',
      duration: lesson.duration || 15,
      isPreview: Boolean(lesson.isPreview),
    });
    setResourceFile(null);
    setLessonModal({ sectionId, lesson });
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    setSavingLesson(true);
    try {
      let lessonId = lessonModal.lesson?._id;
      if (lessonId) {
        await api.put(`/lessons/${lessonId}`, lessonForm);
      } else {
        const res = await api.post(
          `/lessons/section/${lessonModal.sectionId}`,
          lessonForm
        );
        lessonId = res.data.data._id;
      }

      if (resourceFile && lessonId) {
        const fd = new FormData();
        fd.append('file', resourceFile);
        fd.append('title', resourceFile.name);
        if (lessonForm.type === 'pdf' || lessonForm.type === 'resource') {
          fd.append('asMainFile', 'true');
        }
        await api.post(`/lessons/${lessonId}/resources`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      toast.success(lessonModal.lesson ? 'Lesson updated!' : 'Lesson added!');
      setLessonModal(null);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await api.delete(`/lessons/${lessonId}`);
      toast.success('Lesson deleted.');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const moveLesson = async (section, idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= section.lessons.length) return;
    const copy = [...section.lessons];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    try {
      await api.put(`/lessons/section/${section._id}/reorder`, {
        orderedIds: copy.map((l) => l._id),
      });
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSubmitApproval = async () => {
    try {
      const res = await api.post(`/courses/${courseId}/submit-approval`);
      toast.success(res.data.message);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handlePublish = async () => {
    try {
      const res = await api.post(`/courses/${courseId}/publish`);
      toast.success(res.data.message);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading || !course) return <PageLoader />;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/trainer/courses"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Courses
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl font-extrabold text-slate-900">{course.title}</h2>
            <Badge variant={statusBadgeVariant(course.status)} className="capitalize">
              {course.status}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to={`/learn/${course._id}`} className="btn-secondary text-xs">
            <Eye className="h-4 w-4" /> Preview Player
          </Link>
          {['draft', 'rejected'].includes(course.status) && (
            <button type="button" onClick={handleSubmitApproval} className="btn-primary text-xs">
              <Send className="h-4 w-4" /> Submit for Approval
            </button>
          )}
          {course.status === 'approved' && (
            <button
              type="button"
              onClick={handlePublish}
              className="btn-primary bg-emerald-600 hover:bg-emerald-700 text-xs"
            >
              <Globe className="h-4 w-4" /> Publish Course Live
            </button>
          )}
        </div>
      </div>

      {/* Add Section Bar */}
      <form onSubmit={handleAddSection} className="card flex flex-col gap-3 p-4 sm:flex-row">
        <input
          type="text"
          value={newSectionTitle}
          onChange={(e) => setNewSectionTitle(e.target.value)}
          placeholder="New section title (e.g., Module 1: Introduction & Setup)"
          className="input-field flex-1"
        />
        <button type="submit" className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add Section
        </button>
      </form>

      {/* Sections & Lessons List */}
      <div className="space-y-4">
        {sections.length === 0 ? (
          <div className="card p-10 text-center text-sm text-slate-500">
            Add your first section above to start building course lessons.
          </div>
        ) : (
          sections.map((sec, sIdx) => (
            <div key={sec._id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-700">
                    Section {sIdx + 1}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{sec.title}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={sIdx === 0}
                    onClick={() => moveSection(sIdx, -1)}
                    className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                    title="Move section up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={sIdx === sections.length - 1}
                    onClick={() => moveSection(sIdx, 1)}
                    className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                    title="Move section down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openNewLesson(sec._id)}
                    className="btn-primary py-1.5 px-3 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Lesson
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSection(sec._id)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Delete section"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {sec.lessons?.length === 0 ? (
                  <p className="px-5 py-4 text-xs text-slate-400">
                    No lessons in this section yet. Click &ldquo;Add Lesson&rdquo; to begin.
                  </p>
                ) : (
                  sec.lessons.map((lesson, lIdx) => (
                    <div
                      key={lesson._id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {lesson.type === 'video' ? (
                          <PlayCircle className="h-4 w-4 shrink-0 text-brand-600" />
                        ) : (
                          <FileText className="h-4 w-4 shrink-0 text-slate-500" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {lesson.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {lesson.type.toUpperCase()} &bull; {lesson.duration || 10}m
                            {lesson.isPreview ? ' · Free Preview' : ''}
                            {lesson.resources?.length
                              ? ` · ${lesson.resources.length} attachment(s)`
                              : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={lIdx === 0}
                          onClick={() => moveLesson(sec, lIdx, -1)}
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={lIdx === sec.lessons.length - 1}
                          onClick={() => moveLesson(sec, lIdx, 1)}
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditLesson(sec._id, lesson)}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-600"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(lesson._id)}
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Lesson Modal */}
      <Modal
        isOpen={Boolean(lessonModal)}
        onClose={() => setLessonModal(null)}
        title={lessonModal?.lesson ? 'Edit Lesson' : 'Add New Lesson'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveLesson} className="space-y-4">
          <div>
            <label className="label-text">Lesson Title *</label>
            <input
              type="text"
              required
              value={lessonForm.title}
              onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Lesson Type</label>
              <select
                value={lessonForm.type}
                onChange={(e) => setLessonForm({ ...lessonForm, type: e.target.value })}
                className="input-field"
              >
                <option value="video">Video Lesson</option>
                <option value="text">Text / Reading Lesson</option>
                <option value="pdf">PDF Document</option>
                <option value="resource">Downloadable Resource</option>
              </select>
            </div>
            <div>
              <label className="label-text">Duration (minutes)</label>
              <input
                type="number"
                min="1"
                value={lessonForm.duration}
                onChange={(e) =>
                  setLessonForm({ ...lessonForm, duration: Number(e.target.value) })
                }
                className="input-field"
              />
            </div>
          </div>

          {lessonForm.type === 'video' && (
            <div>
              <label className="label-text">Video URL (MP4, YouTube, or Vimeo)</label>
              <input
                type="url"
                value={lessonForm.videoUrl}
                onChange={(e) =>
                  setLessonForm({ ...lessonForm, videoUrl: e.target.value })
                }
                placeholder="https://..."
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="label-text">Short Description</label>
            <input
              type="text"
              value={lessonForm.description}
              onChange={(e) =>
                setLessonForm({ ...lessonForm, description: e.target.value })
              }
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Lesson Notes / Reading Content</label>
            <textarea
              rows={4}
              value={lessonForm.content}
              onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Attach Downloadable File / PDF (optional)</label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:border-brand-400">
              <Upload className="h-4 w-4 text-brand-600" />
              {resourceFile ? resourceFile.name : 'Upload PDF, Slides, ZIP, or Document'}
              <input
                type="file"
                onChange={(e) => setResourceFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={lessonForm.isPreview}
              onChange={(e) =>
                setLessonForm({ ...lessonForm, isPreview: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-brand-600"
            />
            Allow free preview before enrollment
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setLessonModal(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={savingLesson} className="btn-primary">
              {savingLesson ? 'Saving...' : 'Save Lesson'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

