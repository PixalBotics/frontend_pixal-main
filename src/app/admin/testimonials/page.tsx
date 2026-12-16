'use client';

import { useCallback, useEffect, useState } from 'react';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast, useRefetchOnWindowFocus } from '@/hooks';
import { ConfirmModal } from '@/components/ui';
import { testimonialsApi, Testimonial } from '@/api';
import { getErrorMessage } from '@/api/client';

export default function TestimonialsPage() {
  const { token } = useAuth();
  const toast = useToast();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [formData, setFormData] = useState({
    clientName: '',
    reviewText: '',
    stars: 5,
  });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const limit = 9;

  const fetchTestimonials = useCallback(async () => {
    setLoading(true);
    try {
      const response = await testimonialsApi.getAll({ page, limit, sortBy: '-createdAt' });
      if (response.success && response.data?.testimonials) {
        setTestimonials(response.data.testimonials);
      }
      setPagination(response.pagination ?? null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast, page]);

  useEffect(() => {
    fetchTestimonials();
  }, [fetchTestimonials]);

  useRefetchOnWindowFocus(fetchTestimonials);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitLoading(true);
    try {
      if (editingTestimonial) {
        await testimonialsApi.update(editingTestimonial._id, formData, token);
        toast.success('Testimonial updated successfully.');
      } else {
        await testimonialsApi.create(formData, token);
        toast.success('Testimonial created successfully.');
      }
      setShowModal(false);
      setEditingTestimonial(null);
      setFormData({ clientName: '', reviewText: '', stars: 5 });
      fetchTestimonials();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial);
    setFormData({
      clientName: testimonial.clientName ?? testimonial.name ?? '',
      reviewText: testimonial.reviewText ?? testimonial.content ?? '',
      stars: testimonial.stars ?? testimonial.rating ?? 5,
    });
    setShowModal(true);
  };

  const handleDeleteClick = (testimonial: Testimonial) => {
    setDeleteTarget(testimonial);
  };

  const handleDeleteConfirm = async () => {
    if (!token || !deleteTarget) return;
    setDeletingId(deleteTarget._id);
    try {
      await testimonialsApi.delete(deleteTarget._id, token);
      toast.success('Testimonial deleted successfully.');
      setDeleteTarget(null);
      fetchTestimonials();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const openNewModal = () => {
    setEditingTestimonial(null);
    setFormData({ clientName: '', reviewText: '', stars: 5 });
    setShowModal(true);
  };

  const displayName = (t: Testimonial) => t.clientName || t.name || 'Testimonial';

  const cardGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))',
    gap: 'var(--space-md)',
  } as const;

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Testimonials Management</h1>
          <p className="admin-lede">Manage client testimonials (clientName, reviewText, stars)</p>
        </div>
        <button type="button" onClick={openNewModal} className="admin-btn admin-btn--primary">
          Add Testimonial
        </button>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      ) : (
        <>
          <div style={cardGridStyle}>
            {testimonials.map((testimonial) => (
              <div key={testimonial._id} className="admin-panel admin-panel__pad">
                <h3 className="admin-section-title" style={{ marginBottom: 'var(--space-2xs)' }}>
                  {displayName(testimonial)}
                </h3>
                <span className="admin-badge admin-badge--accent">
                  {testimonial.stars ?? testimonial.rating ?? 5} stars
                </span>
                <p
                  className="admin-lede"
                  style={{
                    marginTop: 'var(--space-sm)',
                    marginBottom: 'var(--space-md)',
                    display: '-webkit-box',
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {testimonial.reviewText ?? testimonial.content ?? 'n/a'}
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                  <button
                    type="button"
                    onClick={() => handleEdit(testimonial)}
                    className="admin-btn admin-btn--primary"
                    style={{ flex: 1 }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(testimonial)}
                    disabled={deletingId === testimonial._id}
                    className="admin-btn admin-btn--danger"
                    style={{ flex: 1 }}
                  >
                    {deletingId === testimonial._id ? 'Deleting…' : 'Delete'}
                  </button>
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
            <h2 className="admin-section-title">{editingTestimonial ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Client name</label>
                <input
                  type="text"
                  required
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  className="admin-input"
                  placeholder="Jane Smith"
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Review text</label>
                <textarea
                  rows={6}
                  required
                  value={formData.reviewText}
                  onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
                  className="admin-textarea"
                  placeholder="Excellent service and support!"
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Stars (1–5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={formData.stars}
                  onChange={(e) => setFormData({ ...formData, stars: parseInt(e.target.value, 10) || 5 })}
                  className="admin-input"
                />
              </div>
              <div className="admin-modal__actions">
                <button type="submit" disabled={submitLoading} className="admin-btn admin-btn--primary">
                  {submitLoading
                    ? editingTestimonial
                      ? 'Updating…'
                      : 'Creating…'
                    : editingTestimonial
                      ? 'Update'
                      : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTestimonial(null);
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
          title="Delete testimonial"
          message={deleteTarget ? `Are you sure you want to delete "${displayName(deleteTarget)}"? This action cannot be undone.` : ''}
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
