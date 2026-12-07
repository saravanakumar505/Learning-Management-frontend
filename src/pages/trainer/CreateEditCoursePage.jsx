import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { PageLoader } from '../../components/common/Skeleton';
import { getAssetUrl } from '../../utils/formatters';

export default function CreateEditCoursePage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  const [form, setForm] = useState({
    title: '',
    shortDescription: '',
    description: '',
    category: '',
    thumbnail: '',
    level: 'Beginner',
    language: 'English',
    price: 0,
    duration: 60,
    learningObjectivesText: '',
    prerequisitesText: '',
    requirementsText: '',
    tagsText: '',
  });

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        const list = res.data.data || [];
        setCategories(list);
        if (!isEdit && list.length > 0) {
          setForm((prev) => ({ ...prev, category: prev.category || list[0]._id }));
        }
      })
      .catch(() => {});

    if (isEdit) {
      api
        .get(`/courses/${id}`)
        .then((res) => {
          const c = res.data.data.course;
          setForm({
            title: c.title || '',
            shortDescription: c.shortDescription || '',
            description: c.description || '',
            category: c.category?._id || c.category || '',
            thumbnail: c.thumbnail || '',
            level: c.level || 'Beginner',
            language: c.language || 'English',
            price: c.price || 0,
            duration: c.duration || 60,
            learningObjectivesText: (c.learningObjectives || []).join('\n'),
            prerequisitesText: (c.prerequisites || []).join('\n'),
            requirementsText: (c.requirements || []).join('\n'),
            tagsText: (c.tags || []).join(', '),
          });
        })
        .catch((err) => {
          toast.error(getErrorMessage(err));
          navigate('/trainer/courses');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, navigate]);

  const splitLines = (str) =>
    str
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        shortDescription: form.shortDescription,
        description: form.description,
        category: form.category,
        thumbnail: form.thumbnail,
        level: form.level,
        language: form.language,
        price: Number(form.price) || 0,
        duration: Number(form.duration) || 0,
        learningObjectives: splitLines(form.learningObjectivesText),
        prerequisites: splitLines(form.prerequisitesText),
        requirements: splitLines(form.requirementsText),
        tags: form.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      let courseId = id;
      if (isEdit) {
        await api.put(`/courses/${id}`, payload);
      } else {
        const res = await api.post('/courses', payload);
        courseId = res.data.data._id;
      }

      if (thumbnailFile && courseId) {
        const fd = new FormData();
        fd.append('thumbnail', thumbnailFile);
        await api.post(`/courses/${courseId}/thumbnail`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      toast.success(isEdit ? 'Course updated!' : 'Course draft created! Now add sections and lessons.');
      navigate(`/trainer/courses/${courseId}/builder`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/trainer/courses"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Courses
          </Link>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
            {isEdit ? 'Edit Course Details' : 'Create New Course'}
          </h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5">
        <div>
          <label className="label-text">Course Title *</label>
          <input
            type="text"
            required
            minLength={5}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Full-Stack React & Node.js Production Mastery"
            className="input-field"
          />
        </div>

        <div>
          <label className="label-text">Short Description *</label>
          <input
            type="text"
            required
            minLength={10}
            maxLength={300}
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            placeholder="A crisp 1-2 sentence pitch displayed on course cards"
            className="input-field"
          />
        </div>

        <div>
          <label className="label-text">Full Course Description *</label>
          <textarea
            rows={5}
            required
            minLength={20}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Explain the syllabus depth, projects, and outcomes in detail..."
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="label-text">Category *</label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Difficulty Level</label>
            <select
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              className="input-field"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="All Levels">All Levels</option>
            </select>
          </div>

          <div>
            <label className="label-text">Language</label>
            <input
              type="text"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Price (INR, 0 for Free)</label>
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Estimated Duration (minutes)</label>
            <input
              type="number"
              min="0"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Tags (comma-separated)</label>
            <input
              type="text"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              placeholder="React, Node, Security"
              className="input-field"
            />
          </div>
        </div>

        {/* Thumbnail Upload or URL */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <p className="text-sm font-bold text-slate-900">Course Thumbnail</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text text-xs">Upload Image File (PNG/JPG/WebP)</label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-600 hover:border-brand-400">
                <Upload className="h-4 w-4 text-brand-600" />
                {thumbnailFile ? thumbnailFile.name : 'Choose Thumbnail File'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <label className="label-text text-xs">Or Paste Image URL</label>
              <input
                type="url"
                value={form.thumbnail}
                onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="input-field"
              />
            </div>
          </div>
          {form.thumbnail && !thumbnailFile && (
            <img
              src={getAssetUrl(form.thumbnail)}
              alt="Thumbnail preview"
              className="h-28 w-48 rounded-lg object-cover border border-slate-200"
            />
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Learning Objectives (one per line)</label>
            <textarea
              rows={4}
              value={form.learningObjectivesText}
              onChange={(e) =>
                setForm({ ...form, learningObjectivesText: e.target.value })
              }
              placeholder="Build REST APIs&#10;Deploy to production"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Prerequisites (one per line)</label>
            <textarea
              rows={4}
              value={form.prerequisitesText}
              onChange={(e) => setForm({ ...form, prerequisitesText: e.target.value })}
              placeholder="Basic JavaScript"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Requirements (one per line)</label>
            <textarea
              rows={4}
              value={form.requirementsText}
              onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
              placeholder="Laptop with Node.js"
              className="input-field"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Link to="/trainer/courses" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : isEdit ? 'Save & Open Builder' : 'Create Draft & Add Lessons'}
          </button>
        </div>
      </form>
    </div>
  );
}

