import { useState } from 'react';
import toast from 'react-hot-toast';
import { Lock, Bell, Save } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  const [prefs, setPrefs] = useState({
    emailNotifications: user?.notificationPreferences?.emailNotifications ?? true,
    courseUpdates: user?.notificationPreferences?.courseUpdates ?? true,
    assignmentReminders: user?.notificationPreferences?.assignmentReminders ?? true,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return toast.error('New passwords do not match.');
    }
    setSavingPw(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPw(false);
    }
  };

  const handlePrefsSave = async (e) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const res = await api.put('/auth/profile', {
        notificationPreferences: prefs,
      });
      setUser(res.data.data);
      toast.success('Preferences saved.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Account Settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Update your password and manage notification preferences.
        </p>
      </div>

      {/* Password Update */}
      <form onSubmit={handlePasswordChange} className="card p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <Lock className="h-5 w-5 text-brand-600" />
          <h3 className="text-base font-bold text-slate-900">Change Password</h3>
        </div>
        <div>
          <label className="label-text">Current Password</label>
          <input
            type="password"
            required
            value={pwForm.currentPassword}
            onChange={(e) =>
              setPwForm({ ...pwForm, currentPassword: e.target.value })
            }
            className="input-field"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">New Password</label>
            <input
              type="password"
              required
              value={pwForm.newPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, newPassword: e.target.value })
              }
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Confirm New Password</label>
            <input
              type="password"
              required
              value={pwForm.confirmPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, confirmPassword: e.target.value })
              }
              className="input-field"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={savingPw} className="btn-primary">
            <Save className="h-4 w-4" />
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Notification Preferences */}
      <form onSubmit={handlePrefsSave} className="card p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <Bell className="h-5 w-5 text-brand-600" />
          <h3 className="text-base font-bold text-slate-900">Notification Preferences</h3>
        </div>

        {[
          {
            key: 'emailNotifications',
            label: 'Email Notifications',
            desc: 'Receive important account and certificate alerts via email.',
          },
          {
            key: 'courseUpdates',
            label: 'Course & Lesson Updates',
            desc: 'Get notified when instructors publish new lessons or resources.',
          },
          {
            key: 'assignmentReminders',
            label: 'Assignment & Quiz Alerts',
            desc: 'Stay updated on assignment deadlines and evaluation scores.',
          },
        ].map((item) => (
          <label
            key={item.key}
            className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">{item.label}</p>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
            <input
              type="checkbox"
              checked={prefs[item.key]}
              onChange={(e) =>
                setPrefs({ ...prefs, [item.key]: e.target.checked })
              }
              className="mt-1 h-4.5 w-4.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>
        ))}

        <div className="flex justify-end">
          <button type="submit" disabled={savingPrefs} className="btn-primary">
            <Save className="h-4 w-4" />
            {savingPrefs ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}

