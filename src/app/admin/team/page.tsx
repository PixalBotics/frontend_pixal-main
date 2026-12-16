'use client';

import { useCallback, useEffect, useState } from 'react';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast, useRefetchOnWindowFocus } from '@/hooks';
import { ConfirmModal, RichTextEditor, ImageCropModal } from '@/components/ui';
import { teamApi, TeamMember } from '@/api';
import { getErrorMessage } from '@/api/client';
import { getDisplayImageUrl } from '@/api/config';

const ROLE_OPTIONS = ['Developer', 'Designer', 'Manager', 'Lead', 'Engineer', 'Consultant', 'Analyst', 'Other'];

export default function TeamPage() {
  const { token } = useAuth();
  const toast = useToast();
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    roles: [] as string[],
    bio: '',
    photo: null as File | null,
  });
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const limit = 9;

  const fetchTeam = useCallback(async () => {
    setLoading(true);
    try {
      const response = await teamApi.getAll({ page, limit, sortBy: '-createdAt' });
      if (response.success && response.data?.team) {
        setTeam(response.data.team);
      }
      setPagination(response.pagination ?? null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast, page]);

  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  useRefetchOnWindowFocus(fetchTeam);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitLoading(true);
    try {
      const roleStr = formData.roles.length ? formData.roles.join(', ') : undefined;
      if (editingMember) {
        const res = await teamApi.update(editingMember._id, { name: formData.name, role: roleStr, bio: formData.bio || undefined, photo: formData.photo || undefined }, token);
        toast.success(res.message || 'Team member updated successfully.');
      } else {
        const res = await teamApi.create({ name: formData.name, role: roleStr, bio: formData.bio || undefined, photo: formData.photo || undefined }, token);
        toast.success(res.message || 'Team member created successfully.');
      }
      setShowModal(false);
      setEditingMember(null);
      setFormData({ name: '', roles: [], bio: '', photo: null });
      fetchTeam();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (member: TeamMember) => {
    const roleStr = member.role || member.position || '';
    const roles = roleStr ? roleStr.split(',').map((r) => r.trim()).filter(Boolean) : [];
    setEditingMember(member);
    setFormData({
      name: member.name,
      roles,
      bio: member.bio || '',
      photo: null,
    });
    setShowModal(true);
  };

  const handleDeleteClick = (member: TeamMember) => {
    setDeleteTarget(member);
  };

  const handleDeleteConfirm = async () => {
    if (!token || !deleteTarget) return;
    setDeletingId(deleteTarget._id);
    try {
      const res = await teamApi.delete(deleteTarget._id, token);
      toast.success(res.message || 'Team member deleted successfully.');
      setDeleteTarget(null);
      fetchTeam();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const openNewModal = () => {
    setEditingMember(null);
    setFormData({ name: '', roles: [], bio: '', photo: null });
    setShowModal(true);
  };

  const toggleRole = (role: string) => {
    setFormData((prev) => ({
      ...prev,
      roles: prev.roles.includes(role) ? prev.roles.filter((r) => r !== role) : [...prev.roles, role],
    }));
  };

  const addCustomRole = () => {
    const trimmed = customRoleInput.trim();
    if (!trimmed) return;
    if (formData.roles.includes(trimmed)) {
      setCustomRoleInput('');
      return;
    }
    setFormData((prev) => ({ ...prev, roles: [...prev.roles, trimmed] }));
    setCustomRoleInput('');
  };

  const removeRole = (role: string) => {
    setFormData((prev) => ({ ...prev, roles: prev.roles.filter((r) => r !== role) }));
  };

  const onPhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCropImageSrc(url);
    setPendingCropFile(file);
    setCropModalOpen(true);
  };

  const onCropComplete = useCallback((file: File) => {
    setFormData((prev) => ({ ...prev, photo: file }));
    setCropImageSrc(null);
    setPendingCropFile(null);
    setCropModalOpen(false);
  }, []);

  const closeCropModal = () => {
    setCropModalOpen(false);
    setCropImageSrc((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
    setPendingCropFile(null);
  };

  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (formData.photo && formData.photo instanceof File) {
      const url = URL.createObjectURL(formData.photo);
      setFilePreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setFilePreviewUrl(null);
    return () => {};
  }, [formData.photo]);
  const existingPhotoUrl = editingMember ? getDisplayImageUrl(editingMember) : '';
  const displayPhotoUrl = filePreviewUrl ?? (existingPhotoUrl || null);

  const cardGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))',
    gap: 'var(--space-md)',
  } as const;

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Team Management</h1>
          <p className="admin-lede">Manage team members</p>
        </div>
        <button type="button" onClick={openNewModal} className="admin-btn admin-btn--primary">
          Add Member
        </button>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      ) : (
        <>
          <div style={cardGridStyle}>
            {team.map((member) => (
              <div key={member._id} className="admin-panel">
                {getDisplayImageUrl(member) && (
                  <img
                    src={getDisplayImageUrl(member)}
                    alt={member.name}
                    style={{ width: '100%', height: '12rem', objectFit: 'cover' }}
                  />
                )}
                <div className="admin-panel__pad">
                  <h3 className="admin-section-title" style={{ marginBottom: 'var(--space-2xs)' }}>
                    {member.name}
                  </h3>
                  {(member.role || member.position) && (
                    <p className="admin-lede" style={{ marginTop: 0 }}>
                      {member.role || member.position}
                    </p>
                  )}
                  <p
                    className="admin-lede"
                    style={{
                      marginBottom: 'var(--space-md)',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {member.bio ? member.bio.replace(/<[^>]*>/g, '').slice(0, 160) : 'n/a'}
                  </p>
                  <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                    <button
                      type="button"
                      onClick={() => handleEdit(member)}
                      className="admin-btn admin-btn--primary"
                      style={{ flex: 1 }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(member)}
                      disabled={deletingId === member._id}
                      className="admin-btn admin-btn--danger"
                      style={{ flex: 1 }}
                    >
                      {deletingId === member._id ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className="admin-panel" style={{ marginTop: 'var(--space-md)' }}>
              <div className="admin-pagination" style={{ borderTop: 0 }}>
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
                <div style={{ display: 'flex', gap: 'var(--space-2xs)' }}>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="admin-btn admin-btn--ghost"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= pagination.totalPages}
                    className="admin-btn admin-btn--ghost"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
          </>
        )}

        {showModal && (
          <div className="admin-modal-backdrop">
            <div
              className="admin-modal"
              role="dialog"
              aria-modal="true"
              style={{ maxWidth: '42rem', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <h2 className="admin-section-title">{editingMember ? 'Edit Team Member' : 'Add Team Member'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="admin-label">Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="admin-input"
                  />
                </div>
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="admin-label">Roles (select multiple or type custom)</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2xs)', marginBottom: 'var(--space-sm)' }}>
                    {ROLE_OPTIONS.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => toggleRole(role)}
                        className={
                          formData.roles.includes(role)
                            ? 'admin-btn admin-btn--primary'
                            : 'admin-btn admin-btn--ghost'
                        }
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', alignItems: 'center' }}>
                    <input
                      type="text"
                      value={customRoleInput}
                      onChange={(e) => setCustomRoleInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomRole())}
                      placeholder="Type custom role and press Enter or Add"
                      className="admin-input"
                      style={{ flex: 1, minWidth: '11rem' }}
                    />
                    <button type="button" onClick={addCustomRole} className="admin-btn admin-btn--ghost">
                      Add
                    </button>
                  </div>
                  {formData.roles.length > 0 && (
                    <div style={{ marginTop: 'var(--space-sm)', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2xs)' }}>
                      {formData.roles.map((role) => (
                        <span key={role} className="admin-badge admin-badge--accent">
                          {role}
                          <button
                            type="button"
                            onClick={() => removeRole(role)}
                            className="admin-link"
                            style={{ marginLeft: 'var(--space-2xs)', textDecoration: 'none' }}
                            aria-label={`Remove ${role}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="admin-label">Bio</label>
                  <RichTextEditor
                    value={formData.bio}
                    onChange={(bio) => setFormData((prev) => ({ ...prev, bio }))}
                    placeholder="Write bio (rich text, images supported)..."
                    minHeight="200px"
                    enableImageWithCrop
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Photo (crop before upload)</label>
                  <input type="file" accept="image/*" onChange={onPhotoSelect} className="admin-input" />
                  {displayPhotoUrl && (
                    <div className="admin-panel" style={{ marginTop: 'var(--space-sm)' }}>
                      <img src={displayPhotoUrl} alt="Preview" style={{ width: '100%', height: '10rem', objectFit: 'cover' }} />
                      <p className="admin-lede admin-panel__pad" style={{ margin: 0 }}>
                        {formData.photo?.name ?? 'Current photo'}
                      </p>
                    </div>
                  )}
                </div>
                <div className="admin-modal__actions">
                  <button type="submit" disabled={submitLoading} className="admin-btn admin-btn--primary">
                    {submitLoading
                      ? editingMember
                        ? 'Updating…'
                        : 'Creating…'
                      : editingMember
                        ? 'Update'
                        : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingMember(null);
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

      <ImageCropModal
        open={cropModalOpen}
        imageSrc={cropImageSrc}
        onClose={closeCropModal}
        onCropComplete={onCropComplete}
        aspect={1}
        fileName={pendingCropFile?.name?.replace(/\.[^.]+$/, '-cropped.jpg') || 'cropped.jpg'}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete team member"
        message={deleteTarget ? `Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.` : ''}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        loading={deletingId === deleteTarget?._id}
        onConfirm={handleDeleteConfirm}
        onCancel={() => !deletingId && setDeleteTarget(null)}
      />
    </AdminPageLayout>
  );
}

