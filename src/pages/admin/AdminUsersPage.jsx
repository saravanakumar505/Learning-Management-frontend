import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Search,
  UserPlus,
  Ban,
  CheckCircle2,
  Trash2,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Badge, { statusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function AdminUsersPage({ defaultRole = 'all', trainerAppsOnly = false }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState(defaultRole);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: 'Password123',
    role: 'student',
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (trainerAppsOnly) {
        params.set('trainerAppStatus', 'pending');
      } else if (roleFilter !== 'all') {
        params.set('role', roleFilter);
      }
      if (search.trim()) params.set('search', search.trim());
      params.set('limit', '50');
      const res = await api.get(`/admin/users?${params.toString()}`);
      setUsers(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search, trainerAppsOnly]);

  useEffect(() => {
    setRoleFilter(defaultRole);
  }, [defaultRole]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', newUser);
      toast.success('User created!');
      setCreateOpen(false);
      setNewUser({ name: '', email: '', password: 'Password123', role: 'student' });
      await loadUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/toggle-status`);
      toast.success(res.data.message);
      await loadUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    try {
      await api.put(`/admin/users/${userId}`, { role: nextRole });
      toast.success('User role updated.');
      await loadUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`Permanently delete user "${name}"?`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted.');
      await loadUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleTrainerDecision = async (userId, action) => {
    let reason = '';
    if (action === 'reject') {
      reason = window.prompt('Enter rejection reason for the applicant:');
      if (!reason) return;
    }
    try {
      const res = await api.put(`/admin/users/${userId}/trainer-application`, {
        action,
        reason,
      });
      toast.success(res.data.message);
      await loadUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const pageTitle = trainerAppsOnly
    ? 'Pending Trainer Applications'
    : defaultRole === 'student'
    ? 'Manage Students'
    : defaultRole === 'trainer'
    ? 'Manage Trainers'
    : 'Manage All Users';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">{pageTitle}</h2>
          <p className="mt-1 text-sm text-slate-500">
            Create accounts, adjust roles, suspend or activate users, and approve trainers.
          </p>
        </div>
        {!trainerAppsOnly && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="btn-primary self-start sm:self-auto"
          >
            <UserPlus className="h-4 w-4" /> Add User
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="input-field pl-10"
          />
        </div>
        {!trainerAppsOnly && (
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="input-field sm:w-44"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="trainer">Trainers</option>
            <option value="admin">Admins</option>
          </select>
        )}
      </div>

      {loading ? (
        <PageLoader />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">
                    {trainerAppsOnly ? 'Application Details' : 'Joined'}
                  </th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                      No matching users found.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u._id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        {trainerAppsOnly ? (
                          <Badge variant="amber">Pending Trainer</Badge>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold capitalize"
                          >
                            <option value="student">Student</option>
                            <option value="trainer">Trainer</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={statusBadgeVariant(u.status)} className="capitalize">
                          {u.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {trainerAppsOnly ? (
                          <div>
                            <p className="font-semibold text-slate-800">
                              {u.trainerApplication?.expertise || 'Not specified'}
                            </p>
                            <p className="text-slate-500">
                              {u.trainerApplication?.experienceYears || 0} yrs experience
                            </p>
                          </div>
                        ) : (
                          formatDate(u.createdAt)
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {u.trainerApplication?.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleTrainerDecision(u._id, 'approve')}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleTrainerDecision(u._id, 'reject')}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                              >
                                <XCircle className="h-3.5 w-3.5" /> Reject
                              </button>
                            </>
                          )}
                          {!trainerAppsOnly && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(u._id)}
                                className="btn-secondary py-1 px-2.5 text-xs"
                                title={u.status === 'active' ? 'Suspend user' : 'Activate user'}
                              >
                                <Ban className="h-3.5 w-3.5" />
                                {u.status === 'active' ? 'Suspend' : 'Activate'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u._id, u.name)}
                                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                                title="Delete user"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New User Account"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="label-text">Full Name *</label>
            <input
              type="text"
              required
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Email *</label>
            <input
              type="email"
              required
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Temporary Password *</label>
              <input
                type="text"
                required
                minLength={8}
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Role</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="input-field"
              >
                <option value="student">Student</option>
                <option value="trainer">Trainer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

