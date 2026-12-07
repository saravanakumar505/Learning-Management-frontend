import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit3 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeleton';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', icon: 'BookOpen' });

  const loadCategories = async () => {
    try {
      const res = await api.get('/categories?all=true');
      setCategories(res.data.data || []);
    } catch (_err) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', description: '', icon: 'BookOpen' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description || '',
      icon: cat.icon || 'BookOpen',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/categories/${editing._id}`, form);
        toast.success('Category updated.');
      } else {
        await api.post('/categories', form);
        toast.success('Category created.');
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted.');
      await loadCategories();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Course Categories</h2>
          <p className="mt-1 text-sm text-slate-500">
            Organize the course catalog into clear academic domains.
          </p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" /> New Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat._id} className="card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{cat.name}</h3>
                <Badge variant="brand">{cat.courseCount || 0} courses</Badge>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                {cat.description || 'No description'}
              </p>
            </div>
            <div className="mt-4 flex justify-end gap-1.5 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="btn-secondary py-1 px-2.5 text-xs"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat._id, cat.name)}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Course Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Category Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Icon Key</label>
            <select
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              className="input-field"
            >
              <option value="BookOpen">BookOpen</option>
              <option value="Code2">Code2</option>
              <option value="BarChart3">BarChart3</option>
              <option value="Palette">Palette</option>
              <option value="Cloud">Cloud</option>
              <option value="ShieldCheck">ShieldCheck</option>
              <option value="Briefcase">Briefcase</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Category
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

