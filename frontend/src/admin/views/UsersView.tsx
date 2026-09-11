import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X, Users as UsersIcon } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';

import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

const API_BASE = '/admin/users';

type UiRole = 'Super Admin' | 'Content Editor' | 'Viewer';
type UiStatus = 'Active' | 'Inactive';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UiRole;
  status: UiStatus;
}

// The API uses enum constants; the UI shows readable labels.
const ROLE_FROM_API: Record<string, UiRole> = {
  SUPER_ADMIN: 'Super Admin',
  CONTENT_EDITOR: 'Content Editor',
  VIEWER: 'Viewer',
};
const ROLE_TO_API: Record<UiRole, string> = {
  'Super Admin': 'SUPER_ADMIN',
  'Content Editor': 'CONTENT_EDITOR',
  Viewer: 'VIEWER',
};

const mapApiToLocal = (item: Record<string, unknown>): AdminUser => ({
  id: (item.id as string) || '',
  name: (item.name as string) || '',
  email: (item.email as string) || '',
  role: ROLE_FROM_API[item.role as string] ?? 'Content Editor',
  status: item.isActive === false ? 'Inactive' : 'Active',
});

const userSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  role: z.enum(['Super Admin', 'Content Editor', 'Viewer']),
  status: z.enum(['Active', 'Inactive']),
});

// Only enforced when creating; an empty value on edit means "keep current".
const passwordSchema = z.string().min(8, 'Password must be at least 8 characters');

export const UsersView: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);

  const [isAdding, setIsAdding] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [password, setPassword] = useState('');

  const [formData, setFormData] = useState<Omit<AdminUser, 'id'>>({
    name: '',
    email: '',
    role: 'Content Editor',
    status: 'Active',
  });

  const fetchUsers = async () => {
    try {
      const response = await adminApi.get(API_BASE);
      setUsers(extractData(response.data).map(mapApiToLocal));
    } catch (err) {
      console.warn('UsersView fetchUsers error:', err);
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Surface the API's validation message rather than a generic failure. */
  const apiError = (err: any, fallback: string) => {
    const message = err?.response?.data?.message;
    return Array.isArray(message) ? message.join(', ') : message || fallback;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = userSchema.safeParse(formData);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    const parsedPassword = passwordSchema.safeParse(password);
    if (!parsedPassword.success) {
      toast.error(parsedPassword.error.issues[0].message);
      return;
    }

    setIsSubmitting(true);
    try {
      await toast.promise(
        adminApi.post(API_BASE, {
          name: formData.name,
          email: formData.email,
          password,
          role: ROLE_TO_API[formData.role],
          isActive: formData.status === 'Active',
        }),
        {
          loading: 'Saving user...',
          success: 'User added successfully',
          error: (err) => apiError(err, 'Failed to add user'),
        }
      );
      setIsAdding(false);
      setPassword('');
      setFormData({ name: '', email: '', role: 'Content Editor', status: 'Active' });
      await fetchUsers();
    } catch {
      // toast.promise already surfaced the error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const parsed = userSchema.safeParse({
      name: editingUser.name,
      email: editingUser.email,
      role: editingUser.role,
      status: editingUser.status,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    // A blank password on edit leaves the existing one untouched.
    if (password && !passwordSchema.safeParse(password).success) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setIsSubmitting(true);
    try {
      await toast.promise(
        adminApi.patch(`${API_BASE}/${editingUser.id}`, {
          name: editingUser.name,
          email: editingUser.email,
          role: ROLE_TO_API[editingUser.role],
          isActive: editingUser.status === 'Active',
          ...(password ? { password } : {}),
        }),
        {
          loading: 'Updating user...',
          success: 'User updated successfully',
          error: (err) => apiError(err, 'Failed to update user'),
        }
      );
      setEditingUser(null);
      setPassword('');
      await fetchUsers();
    } catch {
      // toast.promise already surfaced the error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this user?')) return;

    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${id}`), {
        loading: 'Deleting user...',
        success: 'User deleted successfully',
        error: (err) => apiError(err, 'Failed to delete user'),
      });
      await fetchUsers();
    } catch {
      // toast.promise already surfaced the error
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">ADMIN SECURITY</p>
          <h1 className="text-2xl font-black text-black">CMS Admin Users</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage authenticated CMS operators, permissions, roles, and administrative access credentials.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setPassword(""); setIsAdding(true);
              setEditingUser(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>ADD ADMIN USER</span>
          </button>
        </div>
      </div>

      {/* Form Modal */}
      {(isAdding || editingUser) && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-black font-mono uppercase text-red-600">
              {isAdding ? 'Add CMS Operator' : 'Edit CMS Operator'}
            </h2>
            <button
              onClick={() => {
                setIsAdding(false);
                setEditingUser(null);
              }}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={isAdding ? handleAdd : handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">NAME *</label>
                <input
                  type="text"
                  required
                  value={isAdding ? formData.name : editingUser?.name || ''}
                  onChange={(e) =>
                    isAdding
                      ? setFormData({ ...formData, name: e.target.value })
                      : setEditingUser(editingUser ? { ...editingUser, name: e.target.value } : null)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">EMAIL *</label>
                <input
                  type="email"
                  required
                  value={isAdding ? formData.email : editingUser?.email || ''}
                  onChange={(e) =>
                    isAdding
                      ? setFormData({ ...formData, email: e.target.value })
                      : setEditingUser(editingUser ? { ...editingUser, email: e.target.value } : null)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                {isAdding ? 'PASSWORD *' : 'NEW PASSWORD'}
              </label>
              <input
                type="password"
                required={isAdding}
                autoComplete="new-password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isAdding ? 'At least 8 characters' : 'Leave blank to keep the current password'}
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 font-mono"
              />
              <p className="text-[10px] text-neutral-500 mt-1">
                {isAdding
                  ? 'Minimum 8 characters. The user signs in with this password.'
                  : 'Only fill this in if you want to change the password.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">ROLE</label>
                <select
                  value={isAdding ? formData.role : editingUser?.role || 'Content Editor'}
                  onChange={(e) => {
                    const r = e.target.value as AdminUser['role'];
                    if (isAdding) setFormData({ ...formData, role: r });
                    else if (editingUser) setEditingUser({ ...editingUser, role: r });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 font-mono"
                >
                  <option value="Super Admin">Super Admin</option>
                  <option value="Content Editor">Content Editor</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">STATUS</label>
                <select
                  value={isAdding ? formData.status : editingUser?.status || 'Active'}
                  onChange={(e) => {
                    const st = e.target.value as AdminUser['status'];
                    if (isAdding) setFormData({ ...formData, status: st });
                    else if (editingUser) setEditingUser({ ...editingUser, status: st });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 font-mono"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingUser(null);
                }}
                className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-black text-xs font-mono font-bold"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-bold uppercase disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isAdding ? 'ADD USER' : 'SAVE CHANGES'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users Table */}
      {isLoading ? (
        <SkeletonLoader />
      ) : users.length === 0 ? (
        <EmptyState 
          title="No Users Found"
          description="There are currently no admin users in the system."
          actionLabel="Add Admin User"
          icon={<UsersIcon className="w-8 h-8" />}
          onAction={() => { setPassword(""); setIsAdding(true); }}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-900 text-white font-mono text-[11px] uppercase tracking-wider">
                  <th className="p-4 min-w-[150px]">Name</th>
                  <th className="p-4 min-w-[200px]">Email</th>
                  <th className="p-4 min-w-[120px]">Role</th>
                  <th className="p-4 min-w-[100px]">Status</th>
                  <th className="p-4 text-right min-w-[100px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-xs text-neutral-800 font-medium">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="p-4 font-bold text-black font-sans">{u.name}</td>
                    <td className="p-4 font-mono text-neutral-600">{u.email}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded bg-black text-white text-[10px] font-mono font-bold uppercase">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase ${
                          u.status === 'Active' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-neutral-100 text-neutral-500'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setPassword(""); setEditingUser(u); }}
                          className="p-1.5 rounded-lg hover:bg-neutral-200 text-neutral-700"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {u.role !== 'Super Admin' && (
                          <button
                            onClick={() => handleDelete(u.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
