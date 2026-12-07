import { useState } from 'react';
import toast from 'react-hot-toast';
import { Camera, Save, GraduationCap, CheckCircle2, Clock } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import { getAssetUrl, getInitials } from '../../utils/formatters';

export default function ProfilePage() {
  const { user, setUser, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    headline: user?.headline || '',
    bio: user?.bio || '',
    phone: user?.phone || '',
    location: user?.location || '',
    socialLinks: {
      website: user?.socialLinks?.website || '',
      linkedin: user?.socialLinks?.linkedin || '',
      github: user?.socialLinks?.github || '',
    },
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Trainer application state (for students)
  const [trainerApp, setTrainerApp] = useState({
    expertise: user?.trainerApplication?.expertise || '',
    experienceYears: user?.trainerApplication?.experienceYears || 2,
    portfolioUrl: user?.trainerApplication?.portfolioUrl || '',
  });
  const [applying, setApplying] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', form);
      setUser(res.data.data);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    setUploading(true);
    try {
      const res = await api.post('/auth/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUser(res.data.data.user);
      toast.success('Profile photo updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleApplyTrainer = async (e) => {
    e.preventDefault();
    if (!trainerApp.expertise.trim()) {
      return toast.error('Please enter your area of expertise.');
    }
    setApplying(true);
    try {
      await api.post('/auth/apply-trainer', trainerApp);
      await refreshUser();
      toast.success('Trainer application submitted for admin review!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">My Profile</h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your public profile, bio, and contact information.
        </p>
      </div>

      {/* Avatar Header */}
      <div className="card flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
        <div className="relative">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-brand-100 bg-brand-50 text-2xl font-bold text-brand-700">
            {user?.avatar ? (
              <img
                src={getAssetUrl(user.avatar)}
                alt={user.name}
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(user?.name)
            )}
          </div>
          <label className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white bg-brand-600 text-white shadow-sm hover:bg-brand-700">
            <Camera className="h-4 w-4" />
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-slate-900">{user?.name}</h3>
            <Badge variant="brand" className="capitalize">
              {user?.role}
            </Badge>
            {user?.isEmailVerified && (
              <Badge variant="emerald">
                <CheckCircle2 className="h-3 w-3" /> Verified Email
              </Badge>
            )}
          </div>
          <p className="mt-0.5 text-sm text-slate-500">{user?.email}</p>
          <p className="mt-1 text-xs text-slate-400">
            {uploading ? 'Uploading photo...' : 'Click the camera icon to upload a new avatar (JPG/PNG, max 5MB).'}
          </p>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="card p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Professional Headline</label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              placeholder="e.g., Full-Stack Developer"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Phone Number</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="City, Country"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label-text">Bio</label>
          <textarea
            rows={4}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Tell learners or instructors about your background and goals..."
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Website</label>
            <input
              type="url"
              value={form.socialLinks.website}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, website: e.target.value },
                })
              }
              placeholder="https://..."
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">LinkedIn</label>
            <input
              type="url"
              value={form.socialLinks.linkedin}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, linkedin: e.target.value },
                })
              }
              placeholder="https://linkedin.com/in/..."
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">GitHub</label>
            <input
              type="url"
              value={form.socialLinks.github}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, github: e.target.value },
                })
              }
              placeholder="https://github.com/..."
              className="input-field"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Become a Trainer Card for Students */}
      {user?.role === 'student' && (
        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Become a Trainer</h3>
              <p className="text-xs text-slate-500">
                Share your expertise by publishing courses, quizzes, and assignments.
              </p>
            </div>
          </div>

          {user.trainerApplication?.status === 'pending' ? (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <Clock className="h-4.5 w-4.5 shrink-0" />
              Your trainer application is currently under review by the administration team.
            </div>
          ) : (
            <form onSubmit={handleApplyTrainer} className="mt-4 space-y-4">
              {user.trainerApplication?.status === 'rejected' && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  Previous application was not approved:{' '}
                  <strong>{user.trainerApplication.rejectionReason}</strong>. You may re-apply
                  with updated details.
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="label-text">Area of Expertise</label>
                  <input
                    type="text"
                    required
                    value={trainerApp.expertise}
                    onChange={(e) =>
                      setTrainerApp({ ...trainerApp, expertise: e.target.value })
                    }
                    placeholder="e.g., Backend Engineering, UI/UX Design"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Years of Experience</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={trainerApp.experienceYears}
                    onChange={(e) =>
                      setTrainerApp({
                        ...trainerApp,
                        experienceYears: Number(e.target.value),
                      })
                    }
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Portfolio / LinkedIn URL</label>
                <input
                  type="url"
                  value={trainerApp.portfolioUrl}
                  onChange={(e) =>
                    setTrainerApp({ ...trainerApp, portfolioUrl: e.target.value })
                  }
                  placeholder="https://yourportfolio.dev"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={applying} className="btn-primary">
                {applying ? 'Submitting...' : 'Submit Trainer Application'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

