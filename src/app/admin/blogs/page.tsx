'use client';

import { useCallback, useEffect, useState } from 'react';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast, useRefetchOnWindowFocus } from '@/hooks';
import { ConfirmModal, RichTextEditor, ImageCropModal } from '@/components/ui';
import { blogsApi, Blog } from '@/api';
import { getErrorMessage } from '@/api/client';
import { getDisplayImageUrl, getPdfUrl } from '@/api/config';

export default function BlogsPage() {
  const { token } = useAuth();
  const toast = useToast();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Blog | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    image: null as File | null,
    pdf: null as File | null,
  });
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [pendingCropFileName, setPendingCropFileName] = useState<string>('cropped.jpg');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const limit = 9;

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await blogsApi.getAll({ page, limit, sortBy: '-createdAt' });
      if (response.success && response.data?.blogs) {
        setBlogs(response.data.blogs);
      }
      setPagination(response.pagination ?? null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast, page]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  useRefetchOnWindowFocus(fetchBlogs);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitLoading(true);
    try {
      if (editingBlog) {
        await blogsApi.update(editingBlog._id, { name: formData.name, content: formData.content, image: formData.image ?? undefined, pdf: formData.pdf ?? undefined }, token);
        toast.success('Blog updated successfully.');
      } else {
        await blogsApi.create({ name: formData.name, content: formData.content, image: formData.image ?? undefined, pdf: formData.pdf ?? undefined }, token);
        toast.success('Blog created successfully.');
      }
      setShowModal(false);
      setEditingBlog(null);
      setFormData({ name: '', content: '', image: null, pdf: null });
      setImagePreviewUrl(null);
      setCropModalOpen(false);
      setCropImageSrc(null);
      fetchBlogs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (blog: Blog) => {
    setEditingBlog(blog);
    setFormData({
      name: blog.name,
      content: blog.content || '',
      image: null,
      pdf: null,
    });
    setImagePreviewUrl(null);
    setShowModal(true);
  };

  const handleDeleteClick = (blog: Blog) => {
    setDeleteTarget(blog);
  };

  const handleDeleteConfirm = async () => {
    if (!token || !deleteTarget) return;
    setDeletingId(deleteTarget._id);
    try {
      const res = await blogsApi.delete(deleteTarget._id, token);
      toast.success(res.message || 'Blog deleted successfully.');
      setDeleteTarget(null);
      fetchBlogs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const openNewModal = () => {
    setEditingBlog(null);
    setFormData({ name: '', content: '', image: null, pdf: null });
    setImagePreviewUrl(null);
    setCropModalOpen(false);
    setCropImageSrc(null);
    setShowModal(true);
  };

  const onImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingCropFileName(file.name.replace(/\.[^.]+$/, '-cropped.jpg') || 'cropped.jpg');
    setFormData((prev) => ({ ...prev, image: file }));
  };

  const openCoverCropModal = () => {
    const file = formData.image;
    if (!file) return;
    setCropImageSrc(URL.createObjectURL(file));
    setCropModalOpen(true);
  };

  const onImageCropComplete = useCallback((file: File) => {
    setFormData((prev) => ({ ...prev, image: file }));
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

  useEffect(() => {
    if (formData.image && formData.image instanceof File) {
      const url = URL.createObjectURL(formData.image);
      setImagePreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setImagePreviewUrl(null);
    return () => {};
  }, [formData.image]);

  const existingImageUrl = editingBlog ? getDisplayImageUrl(editingBlog) : '';
  const displayImageUrl = imagePreviewUrl ?? (existingImageUrl || null);

  const cardGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))',
    gap: 'var(--space-md)',
  } as const;

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Blogs Management</h1>
          <p className="admin-lede">Manage blog posts</p>
        </div>
        <button type="button" onClick={openNewModal} className="admin-btn admin-btn--primary">
          Add Blog
        </button>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      ) : (
        <>
          <div style={cardGridStyle}>
              {blogs.map((blog) => {
                return (
                <div key={blog._id} className="admin-panel">
                {getDisplayImageUrl(blog) && (
                  <img
                    src={getDisplayImageUrl(blog)}
                    alt={blog.name}
                    style={{ width: '100%', height: '10rem', objectFit: 'cover' }}
                  />
                )}
                <div className="admin-panel__pad">
                  <h3 className="admin-section-title" style={{ marginBottom: 'var(--space-2xs)' }}>
                    {blog.name}
                  </h3>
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
                    {blog.content
                      ? blog.content.replace(/<[^>]*>/g, '').slice(0, 120) +
                        (blog.content.length > 120 ? '...' : '')
                      : 'n/a'}
                  </p>
                  {getPdfUrl(blog) && (
                    <a
                      href={getPdfUrl(blog)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-link"
                    >
                      View PDF
                    </a>
                  )}
                  <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
                    <button
                      type="button"
                      onClick={() => handleEdit(blog)}
                      className="admin-btn admin-btn--primary"
                      style={{ flex: 1 }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(blog)}
                      disabled={deletingId === blog._id}
                      className="admin-btn admin-btn--danger"
                      style={{ flex: 1 }}
                    >
                      {deletingId === blog._id ? 'Deleting…' : 'Delete'}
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
              style={{ maxWidth: '42rem', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <h2 className="admin-section-title">{editingBlog ? 'Edit Blog' : 'Add Blog'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="admin-label" htmlFor="blog-title">
                    Title
                  </label>
                  <input
                    id="blog-title"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="admin-input"
                  />
                </div>
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="admin-label">Content</label>
                  <RichTextEditor
                    value={formData.content}
                    onChange={(content) => setFormData((prev) => ({ ...prev, content }))}
                    placeholder="Write blog content…"
                    minHeight="240px"
                    enableImageWithCrop
                  />
                </div>
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="admin-label">Cover image</label>
                  <p className="admin-lede" style={{ marginTop: 0 }}>
                    Image shows in full after you choose a file. Use Crop only if you want to zoom or reframe before
                    upload.
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onImageSelect}
                    className="admin-input"
                  />
                  {displayImageUrl && (
                    <div className="admin-panel" style={{ marginTop: 'var(--space-sm)' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minHeight: '10rem',
                          maxHeight: '16rem',
                          padding: 'var(--space-sm)',
                        }}
                      >
                        <img
                          src={displayImageUrl}
                          alt="Preview"
                          style={{ maxHeight: '15rem', width: '100%', objectFit: 'contain' }}
                        />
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
                          {formData.image?.name ?? 'Current image'}
                        </p>
                        {formData.image && (
                          <button type="button" onClick={openCoverCropModal} className="admin-btn admin-btn--ghost">
                            Crop
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className="admin-field">
                  <label className="admin-label">PDF File</label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setFormData({ ...formData, pdf: e.target.files?.[0] || null })}
                    className="admin-input"
                  />
                  {(formData.pdf?.name || getPdfUrl(editingBlog ?? null)) && (
                    <p className="admin-lede" style={{ marginTop: 'var(--space-sm)' }}>
                      {formData.pdf?.name ? (
                        <span>
                          Selected: <strong>{formData.pdf.name}</strong>
                        </span>
                      ) : editingBlog ? (
                        <a
                          href={getPdfUrl(editingBlog)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-link"
                        >
                          Current PDF
                        </a>
                      ) : null}
                    </p>
                  )}
                </div>
                <div className="admin-modal__actions">
                  <button type="submit" disabled={submitLoading} className="admin-btn admin-btn--primary">
                    {submitLoading ? (editingBlog ? 'Updating…' : 'Creating…') : editingBlog ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingBlog(null);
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
        onCropComplete={onImageCropComplete}
        aspect={16 / 9}
        fileName={pendingCropFileName}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete blog"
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

