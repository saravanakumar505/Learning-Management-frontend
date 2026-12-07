import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Send, Save, Settings } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { PageLoader } from '../../components/common/Skeleton';

export default function AdminNotificationsSettingsPage({ mode = 'settings' }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(mode === 'settings');
  const [saving, setSaving] = useState(false);

  const [broadcast, setBroadcast] = useState({
    targetRole: 'all',
    title: '',
    message: '',
    link: '',
  });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (mode === 'settings') {
      api
        .get('/admin/settings')
        .then((res) => setSettings(res.data.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [mode]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/admin/settings', settings);
      setSettings(res.data.data);
      toast.success('Platform settings saved!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await api.post('/admin/notifications/broadcast', broadcast);
      toast.success(res.data.message);
      setBroadcast({ targetRole: 'all', title: '', message: '', link: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (loading) return <PageLoader />;

  if (mode === 'notifications') {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Broadcast Real-Time Notification
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Send instant Socket.IO and in-app notifications to students, trainers, or all users.
          </p>
        </div>

        <form onSubmit={handleBroadcast} className="card p-6 space-y-4">
          <div>
            <label className="label-text">Target Audience</label>
            <select
              value={broadcast.targetRole}
              onChange={(e) =>
                setBroadcast({ ...broadcast, targetRole: e.target.value })
              }
              className="input-field"
            >
              <option value="all">All Active Users</option>
              <option value="student">Students Only</option>
              <option value="trainer">Trainers Only</option>
            </select>
          </div>
          <div>
            <label className="label-text">Notification Title *</label>
            <input
              type="text"
              required
              value={broadcast.title}
              onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })}
              placeholder="e.g., New Courses Launched This Week"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Message *</label>
            <textarea
              rows={4}
              required
              value={broadcast.message}
              onChange={(e) =>
                setBroadcast({ ...broadcast, message: e.target.value })
              }
              placeholder="Write the announcement message..."
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Optional Destination Route</label>
            <input
              type="text"
              value={broadcast.link}
              onChange={(e) => setBroadcast({ ...broadcast, link: e.target.value })}
              placeholder="/courses"
              className="input-field"
            />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={sending} className="btn-primary">
              <Send className="h-4 w-4" />
              {sending ? 'Sending...' : 'Send Broadcast'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Platform Settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Configure global platform policies, approval workflows, and payment options.
        </p>
      </div>

      {settings && (
        <form onSubmit={handleSaveSettings} className="card p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Settings className="h-5 w-5 text-brand-600" />
            <h3 className="text-base font-bold text-slate-900">General Configuration</h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Platform Name</label>
              <input
                type="text"
                value={settings.platformName || ''}
                onChange={(e) =>
                  setSettings({ ...settings, platformName: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Support Email</label>
              <input
                type="email"
                value={settings.supportEmail || ''}
                onChange={(e) =>
                  setSettings({ ...settings, supportEmail: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-3">
            {[
              {
                key: 'requireCourseApproval',
                label: 'Require Admin Approval Before Publishing Courses',
                desc: 'Trainers submit completed courses to the admin queue prior to going live.',
              },
              {
                key: 'allowTrainerApplications',
                label: 'Allow Student Trainer Applications',
                desc: 'Students can apply to become instructors from registration or profile.',
              },
              {
                key: 'enablePayments',
                label: 'Enable Paid Courses (Razorpay Checkout)',
                desc: 'Allow trainers to monetize courses with verified payment checkout.',
              },
            ].map((opt) => (
              <label
                key={opt.key}
                className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{opt.label}</p>
                  <p className="text-xs text-slate-500">{opt.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(settings[opt.key])}
                  onChange={(e) =>
                    setSettings({ ...settings, [opt.key]: e.target.checked })
                  }
                  className="mt-1 h-4.5 w-4.5 rounded border-slate-300 text-brand-600"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Platform Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

