'use client';

import { useCallback, useEffect, useState } from 'react';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast, useRefetchOnWindowFocus } from '@/hooks';
import { ConfirmModal } from '@/components/ui';
import { contactApi, type ContactMessage } from '@/api';
import { getErrorMessage } from '@/api/client';

export default function ContactPage() {
  const { token } = useAuth();
  const toast = useToast();
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [detailMessage, setDetailMessage] = useState<ContactMessage | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);

  const limit = 10;

  const fetchContacts = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await contactApi.getAll(
        { page, limit, search: search || undefined, sortBy: '-createdAt' },
        token
      );
      const raw = response.data;
      const list = raw?.contacts ?? (raw as { messages?: ContactMessage[] })?.messages ?? (Array.isArray(raw) ? raw : []);
      setContacts(Array.isArray(list) ? list : []);
      if (response.pagination) {
        setPagination(response.pagination);
      } else {
        setPagination(null);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
      setContacts([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, limit, search, toast]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  useRefetchOnWindowFocus(fetchContacts);

  const handleDeleteClick = (msg: ContactMessage) => {
    setDeleteTarget(msg);
  };

  const handleDeleteConfirm = async () => {
    if (!token || !deleteTarget) return;
    setDeletingId(deleteTarget._id);
    try {
      await contactApi.delete(deleteTarget._id, token);
      toast.success('Contact message deleted.');
      setDeleteTarget(null);
      if (detailMessage?._id === deleteTarget._id) setDetailMessage(null);
      fetchContacts();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'n/a';
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return dateStr;
    }
  };

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Contact Messages</h1>
          <p className="admin-lede">View and manage contact form submissions</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
          <input
            type="search"
            placeholder="Search name, email, subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setPage(1)}
            className="admin-input"
            style={{ minWidth: '12.5rem' }}
          />
          <button type="button" onClick={() => setPage(1)} className="admin-btn admin-btn--primary">
            Search
          </button>
        </div>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      ) : contacts.length === 0 ? (
        <div className="admin-panel admin-empty">No contact messages found.</div>
      ) : (
        <div className="admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((msg) => (
                  <tr key={msg._id}>
                    <td>{msg.name}</td>
                    <td>
                      <a href={`mailto:${msg.email}`} className="admin-link">
                        {msg.email}
                      </a>
                    </td>
                    <td style={{ maxWidth: '12.5rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {msg.subject ?? 'n/a'}
                    </td>
                    <td>{formatDate(msg.createdAt)}</td>
                    <td>
                      <span
                        className={
                          msg.status === 'replied' || msg.replied
                            ? 'admin-badge admin-badge--accent'
                            : 'admin-badge'
                        }
                      >
                        {msg.replied ? 'Replied' : msg.status ?? 'New'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                        <button type="button" onClick={() => setDetailMessage(msg)} className="admin-link">
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(msg)}
                          disabled={deletingId === msg._id}
                          className="admin-btn admin-btn--danger"
                        >
                          {deletingId === msg._id ? 'Deleting…' : 'Delete'}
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
          )}
        </div>
      )}

      {detailMessage && (
        <div className="admin-modal-backdrop">
          <div
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            style={{ maxWidth: '32rem', maxHeight: '90vh', display: 'flex', flexDirection: 'column', padding: 0 }}
          >
            <div className="admin-panel__head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 className="admin-section-title" style={{ margin: 0 }}>
                Contact Message
              </h2>
              <button
                type="button"
                onClick={() => setDetailMessage(null)}
                className="admin-btn admin-btn--ghost"
                aria-label="Close"
              >
                Close
              </button>
            </div>
            <div className="admin-panel__pad" style={{ overflowY: 'auto' }}>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <span className="admin-label">Name</span>
                <p style={{ margin: 0 }}>{detailMessage.name}</p>
              </div>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <span className="admin-label">Email</span>
                <p style={{ margin: 0 }}>
                  <a href={`mailto:${detailMessage.email}`} className="admin-link">
                    {detailMessage.email}
                  </a>
                </p>
              </div>
              {detailMessage.phone && (
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <span className="admin-label">Phone</span>
                  <p style={{ margin: 0 }}>
                    <a href={`tel:${detailMessage.phone}`} className="admin-link">
                      {detailMessage.phone}
                    </a>
                  </p>
                </div>
              )}
              {detailMessage.subject && (
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <span className="admin-label">Subject</span>
                  <p style={{ margin: 0 }}>{detailMessage.subject}</p>
                </div>
              )}
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <span className="admin-label">Message</span>
                <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{detailMessage.message}</p>
              </div>
              <p className="admin-lede" style={{ margin: 0 }}>
                {formatDate(detailMessage.createdAt)}
                {detailMessage.status && `, ${detailMessage.status}`}
                {detailMessage.replied && ', Replied'}
              </p>
            </div>
            <div className="admin-modal__actions admin-panel__pad" style={{ marginTop: 0, borderTop: 'var(--rule-hair) solid var(--color-rule)' }}>
              <a
                href={`mailto:${detailMessage.email}?subject=Re: ${encodeURIComponent(detailMessage.subject ?? 'Your message')}`}
                className="admin-btn admin-btn--primary"
                style={{ textAlign: 'center' }}
              >
                Reply via email
              </a>
              <button type="button" onClick={() => setDetailMessage(null)} className="admin-btn admin-btn--ghost">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

        <ConfirmModal
          open={!!deleteTarget}
          title="Delete message"
          message={deleteTarget ? `Are you sure you want to delete this contact message from "${deleteTarget.name}"?` : ''}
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
