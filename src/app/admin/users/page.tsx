'use client';

import { useCallback, useState } from 'react';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast, useRefetchOnWindowFocus, useUsers } from '@/hooks';
import { UsersProvider } from '@/contexts/UsersContext';
import { ConfirmModal } from '@/components/ui';
import type { User } from '@/api/auth';
import type { CreateUserData } from '@/api/users';
import { getErrorMessage } from '@/api/client';

function UsersPageContent() {
  const toast = useToast();
  const {
    users,
    loading,
    refetch,
    page,
    setPage,
    pagination,
    createUser,
    updateUser,
    deleteUser,
    deletingId,
  } = useUsers();
  const [submitLoading, setSubmitLoading] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<CreateUserData>({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useRefetchOnWindowFocus(refetch);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      if (editingUser) {
        const { password, ...updateData } = formData;
        await updateUser(editingUser._id, updateData);
      } else {
        await createUser(formData);
      }
      setShowFormModal(false);
      setEditingUser(null);
      setFormData({ name: '', email: '', password: '', role: 'user' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
    });
    setShowFormModal(true);
  };

  const handleDeleteClick = (user: User) => {
    setDeleteTarget({ id: user._id, name: user.name });
  };

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await deleteUser(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleteLoading(false);
    }
  }, [deleteTarget, deleteUser]);

  const openNewModal = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '', role: 'user' });
    setShowFormModal(true);
  };

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">User Management</h1>
          <p className="admin-lede">Manage system users (excluding yourself)</p>
        </div>
        <button type="button" onClick={openNewModal} className="admin-btn admin-btn--primary">
          Add User
        </button>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      ) : (
        <div className="admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span
                        className={
                          user.role === 'admin' || user.role === 'systemmanager'
                            ? 'admin-badge admin-badge--accent'
                            : 'admin-badge'
                        }
                      >
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                        <button type="button" onClick={() => handleEdit(user)} className="admin-link">
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(user)}
                          disabled={deletingId === user._id}
                          className="admin-btn admin-btn--danger"
                        >
                          {deletingId === user._id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className="admin-pagination">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div style={{ display: 'flex', gap: 'var(--space-2xs)' }}>
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page <= 1}
                  className="admin-btn admin-btn--ghost"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= pagination.totalPages}
                  className="admin-btn admin-btn--ghost"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {showFormModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal" role="dialog" aria-modal="true">
            <h2 className="admin-section-title">{editingUser ? 'Edit User' : 'Add User'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label" htmlFor="user-name">
                  Name
                </label>
                <input
                  id="user-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label" htmlFor="user-email">
                  Email
                </label>
                <input
                  id="user-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="admin-input"
                />
              </div>
              {!editingUser && (
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="admin-label" htmlFor="user-password">
                    Password
                  </label>
                  <input
                    id="user-password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="admin-input"
                  />
                </div>
              )}
              <div className="admin-field">
                <label className="admin-label" htmlFor="user-role">
                  Role
                </label>
                <select
                  id="user-role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as CreateUserData['role'] })}
                  className="admin-select"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="systemmanager">System Manager</option>
                </select>
              </div>
              <div className="admin-modal__actions">
                <button type="submit" disabled={submitLoading} className="admin-btn admin-btn--primary">
                  {submitLoading
                    ? editingUser
                      ? 'Updating…'
                      : 'Creating…'
                    : editingUser
                      ? 'Update'
                      : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFormModal(false);
                    setEditingUser(null);
                  }}
                  className="admin-btn admin-btn--ghost"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

        <ConfirmModal
          open={!!deleteTarget}
          title="Delete user"
          message={
            deleteTarget
              ? `Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`
              : ''
          }
          confirmLabel="Delete"
          cancelLabel="Cancel"
          variant="danger"
          loading={deleteLoading}
          onConfirm={handleDeleteConfirm}
          onCancel={() => !deleteLoading && setDeleteTarget(null)}
        />
    </AdminPageLayout>
  );
}

export default function UsersPage() {
  const { token } = useAuth();
  const toast = useToast();

  if (!token) {
    return null;
  }

  return (
    <UsersProvider
      token={token}
      onError={(msg) => toast.error(msg)}
      onSuccess={(msg) => toast.success(msg)}
    >
      <UsersPageContent />
    </UsersProvider>
  );
}
