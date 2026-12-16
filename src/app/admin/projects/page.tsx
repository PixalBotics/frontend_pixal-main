'use client';

import { useCallback, useEffect, useState } from 'react';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast, useRefetchOnWindowFocus } from '@/hooks';
import { ConfirmModal, RichTextEditor, ImageCropModal } from '@/components/ui';
import { projectsApi, Project, getProjectDisplayImage } from '@/api';
import { getErrorMessage } from '@/api/client';
import { getAssetUrl, getDisplayImageUrl } from '@/api/config';

const MAX_GALLERY = 10;

function newId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `g-${Date.now()}-${Math.random()}`;
}

type GalleryEntry = {
  id: string;
  file?: File;
  /** Raw path from API (for retainedGallery on update) */
  existingPath?: string;
  previewUrl: string;
};

export default function ProjectsPage() {
  const { token } = useAuth();
  const toast = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverRemoved, setCoverRemoved] = useState(false);
  const [galleryItems, setGalleryItems] = useState<GalleryEntry[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const limit = 9;

  const revokeGalleryBlob = useCallback((items: GalleryEntry[]) => {
    items.forEach((e) => {
      if (e.file && e.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(e.previewUrl);
      }
    });
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    revokeGalleryBlob(galleryItems);
    setGalleryItems([]);
    setFormData({ name: '', description: '' });
    setCoverFile(null);
    setCoverRemoved(false);
    setEditingProject(null);
  }, [galleryItems, revokeGalleryBlob]);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const response = await projectsApi.getAll({ page, limit, sortBy: '-createdAt' });
      if (response.success && response.data?.projects) {
        setProjects(response.data.projects);
      }
      setPagination(response.pagination ?? null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast, page]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useRefetchOnWindowFocus(fetchProjects);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitLoading(true);
    try {
      const newGalleryFiles = galleryItems.filter((g) => g.file).map((g) => g.file!);
      const retainedPaths = galleryItems.filter((g) => g.existingPath).map((g) => g.existingPath!);

      if (editingProject) {
        const res = await projectsApi.update(
          editingProject._id,
          {
            name: formData.name.trim(),
            description: formData.description,
            coverImage: coverFile ?? undefined,
            removeCover: coverRemoved && !coverFile,
            images: newGalleryFiles.length ? newGalleryFiles : undefined,
            retainedGallery: retainedPaths,
          },
          token
        );
        toast.success(res.message || 'Project updated successfully.');
      } else {
        const res = await projectsApi.create(
          {
            name: formData.name.trim(),
            description: formData.description || undefined,
            coverImage: coverFile ?? undefined,
            images: newGalleryFiles.length ? newGalleryFiles : undefined,
          },
          token
        );
        toast.success(res.message || 'Project created successfully.');
      }
      closeModal();
      fetchProjects();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      description: project.description || '',
    });
    setCoverFile(null);
    setCoverRemoved(false);
    revokeGalleryBlob(galleryItems);
    const imgs = project.images ?? [];
    setGalleryItems(
      imgs.map((path, i) => ({
        id: `ex-${i}-${path}`,
        existingPath: path,
        previewUrl: getAssetUrl(path),
      }))
    );
    setShowModal(true);
  };

  const handleDeleteClick = (project: Project) => {
    setDeleteTarget(project);
  };

  const handleDeleteConfirm = async () => {
    if (!token || !deleteTarget) return;
    setDeletingId(deleteTarget._id);
    try {
      const res = await projectsApi.delete(deleteTarget._id, token);
      toast.success(res.message || 'Project deleted successfully.');
      setDeleteTarget(null);
      fetchProjects();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const openNewModal = useCallback(() => {
    revokeGalleryBlob(galleryItems);
    setGalleryItems([]);
    setFormData({ name: '', description: '' });
    setCoverFile(null);
    setCoverRemoved(false);
    setEditingProject(null);
    setShowModal(true);
  }, [galleryItems, revokeGalleryBlob]);

  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);

  const onCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setCoverRemoved(false);
  };

  const openCoverCropModal = () => {
    if (!coverFile) return;
    setCropImageSrc(URL.createObjectURL(coverFile));
    setCropModalOpen(true);
  };

  const onImageCropComplete = useCallback((file: File) => {
    setCoverFile(file);
    setCropImageSrc((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
    setCropModalOpen(false);
  }, []);

  const closeCropModal = () => {
    setCropModalOpen(false);
    setCropImageSrc((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
  };

  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (coverFile) {
      const url = URL.createObjectURL(coverFile);
      setCoverPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setCoverPreviewUrl(null);
    return () => {};
  }, [coverFile]);

  const existingCoverUrl = editingProject && !coverRemoved ? getDisplayImageUrl(editingProject) : '';
  const displayCoverUrl = coverPreviewUrl || existingCoverUrl || null;

  const addGalleryFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const slots = MAX_GALLERY - galleryItems.length;
    if (slots <= 0) {
      toast.error(`Maximum ${MAX_GALLERY} gallery images. Remove some to add more.`);
      return;
    }
    const images = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (images.length === 0) {
      toast.error('Choose image files only.');
      return;
    }
    const toAdd = images.slice(0, slots);
    const next: GalleryEntry[] = toAdd.map((file) => ({
      id: newId(),
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setGalleryItems((prev) => [...prev, ...next].slice(0, MAX_GALLERY));
    if (images.length > toAdd.length) {
      toast.error(`Only ${toAdd.length} image(s) added (max ${MAX_GALLERY} total).`);
    }
  };

  const removeGalleryEntry = (id: string) => {
    setGalleryItems((prev) => {
      const entry = prev.find((x) => x.id === id);
      if (entry?.file && entry.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(entry.previewUrl);
      }
      return prev.filter((x) => x.id !== id);
    });
  };

  const cardGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))',
    gap: 'var(--space-md)',
  } as const;

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Portfolio projects</h1>
          <p className="admin-lede">
            Create and manage projects: cover image plus up to {MAX_GALLERY} gallery images
          </p>
        </div>
        <button type="button" onClick={openNewModal} className="admin-btn admin-btn--primary">
          Add project
        </button>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      ) : (
        <>
        <div style={cardGridStyle}>
          {projects.map((project) => {
            const imgUrl = getProjectDisplayImage(project);
            const galleryCount = project.images?.length ?? 0;
            return (
              <div key={project._id} className="admin-panel">
                {imgUrl ? (
                  <img src={imgUrl} alt={project.name} style={{ height: '12rem', width: '100%', objectFit: 'cover' }} />
                ) : (
                  <div className="admin-empty" style={{ minHeight: '12rem', padding: 'var(--space-md)' }}>
                    No cover
                  </div>
                )}
                <div className="admin-panel__pad">
                  <h3 className="admin-section-title" style={{ marginBottom: 'var(--space-2xs)' }}>
                    {project.name}
                  </h3>
                  {galleryCount > 0 && (
                    <span className="admin-badge admin-badge--accent">
                      {galleryCount} gallery image{galleryCount !== 1 ? 's' : ''}
                    </span>
                  )}
                  <p
                    className="admin-lede"
                    style={{
                      marginTop: 'var(--space-sm)',
                      marginBottom: 'var(--space-md)',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {project.description
                      ? (() => {
                          const p = project.description.replace(/<[^>]*>/g, '').trim();
                          return p ? `${p.slice(0, 150)}${p.length > 150 ? '…' : ''}` : 'n/a';
                        })()
                      : 'n/a'}
                  </p>
                  <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                    <button
                      type="button"
                      onClick={() => handleEdit(project)}
                      className="admin-btn admin-btn--primary"
                      style={{ flex: 1 }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(project)}
                      disabled={deletingId === project._id}
                      className="admin-btn admin-btn--danger"
                      style={{ flex: 1 }}
                    >
                      {deletingId === project._id ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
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
            style={{ maxWidth: '48rem', maxHeight: '92vh', overflowY: 'auto' }}
          >
            <h2 className="admin-section-title">{editingProject ? 'Edit project' : 'New project'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="admin-input"
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Description</label>
                <RichTextEditor
                  value={formData.description}
                  onChange={(description) => setFormData((prev) => ({ ...prev, description }))}
                  placeholder="Project description…"
                  minHeight="200px"
                  enableImageWithCrop
                />
              </div>

              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Cover image (thumbnail)</label>
                <p className="admin-lede" style={{ marginTop: 0 }}>
                  Sent as <code>coverImage</code>. Optional.
                </p>
                <input type="file" accept="image/*" onChange={onCoverSelect} className="admin-input" />
                {displayCoverUrl && (
                  <div className="admin-panel" style={{ marginTop: 'var(--space-sm)' }}>
                    <div
                      style={{
                        display: 'flex',
                        maxHeight: '16rem',
                        minHeight: '10rem',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 'var(--space-sm)',
                      }}
                    >
                      <img src={displayCoverUrl} alt="" style={{ maxHeight: '15rem', width: '100%', objectFit: 'contain' }} />
                    </div>
                    <div
                      className="admin-panel__pad"
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: 'var(--space-sm)',
                        borderTop: 'var(--rule-hair) solid var(--color-rule)',
                      }}
                    >
                      <p className="admin-lede" style={{ flex: 1, margin: 0 }}>
                        {coverFile?.name ?? (existingCoverUrl ? 'Current cover' : '')}
                      </p>
                      {coverFile && (
                        <button type="button" onClick={openCoverCropModal} className="admin-btn admin-btn--ghost">
                          Crop
                        </button>
                      )}
                      {(coverFile || (editingProject && existingCoverUrl && !coverRemoved)) && (
                        <button
                          type="button"
                          onClick={() => {
                            setCoverFile(null);
                            if (editingProject) setCoverRemoved(true);
                          }}
                          className="admin-btn admin-btn--danger"
                        >
                          Remove cover
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="admin-field">
                <label className="admin-label">Gallery images</label>
                <p className="admin-lede" style={{ marginTop: 0 }}>
                  Up to {MAX_GALLERY} files, sent as repeated <code>images</code> fields. Remove any row before save to
                  drop it.
                  {editingProject
                    ? ' On save we send which existing paths to keep (retainedGallery) plus any new files.'
                    : ''}
                </p>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={galleryItems.length >= MAX_GALLERY}
                  onChange={(e) => {
                    addGalleryFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="admin-input"
                />
                {galleryItems.length > 0 && (
                  <ul
                    style={{
                      marginTop: 'var(--space-sm)',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(6rem, 1fr))',
                      gap: 'var(--space-sm)',
                      listStyle: 'none',
                      padding: 0,
                    }}
                  >
                    {galleryItems.map((g) => (
                      <li key={g.id} className="admin-panel" style={{ position: 'relative' }}>
                        <img src={g.previewUrl} alt="" style={{ aspectRatio: '1', width: '100%', objectFit: 'cover' }} />
                        <button
                          type="button"
                          onClick={() => removeGalleryEntry(g.id)}
                          className="admin-btn admin-btn--danger"
                          style={{ position: 'absolute', top: 4, right: 4, minHeight: 28, padding: '0 6px', fontSize: 'var(--text-xs)' }}
                        >
                          Remove
                        </button>
                        {g.file && (
                          <p className="admin-lede" style={{ margin: 0, padding: '2px 4px', fontSize: '10px' }}>
                            {g.file.name}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="admin-modal__actions">
                <button type="submit" disabled={submitLoading} className="admin-btn admin-btn--primary">
                  {submitLoading
                    ? editingProject
                      ? 'Updating…'
                      : 'Creating…'
                    : editingProject
                      ? 'Save changes'
                      : 'Create project'}
                </button>
                <button type="button" onClick={closeModal} className="admin-btn admin-btn--ghost">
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
        onCropComplete={onImageCropComplete}
        aspect={16 / 9}
        fileName="project-cover.jpg"
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete project"
        message={deleteTarget ? `Delete “${deleteTarget.name}”? This cannot be undone.` : ''}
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
