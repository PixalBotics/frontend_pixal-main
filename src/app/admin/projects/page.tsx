'use client';

import { useCallback, useEffect, useState } from 'react';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast, useRefetchOnWindowFocus } from '@/hooks';
import { ConfirmModal, RichTextEditor, ImageCropModal } from '@/components/ui';
import {
  projectsApi,
  Project,
  ProjectMetric,
  ProjectProcessStep,
  ProjectStatus,
  getProjectDisplayImage,
} from '@/api';
import { getErrorMessage } from '@/api/client';
import { getAssetUrl, getDisplayImageUrl } from '@/api/config';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '@/lib/projectMeta';

const MAX_GALLERY = 10;

function newId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `g-${Date.now()}-${Math.random()}`;
}

type GalleryEntry = {
  id: string;
  file?: File;
  existingPath?: string;
  previewUrl: string;
};

type FormState = {
  name: string;
  summary: string;
  description: string;
  category: string;
  client: string;
  duration: string;
  teamSize: string;
  status: ProjectStatus;
  liveDemoUrl: string;
  websiteUrl: string;
  techStackText: string;
  featuresText: string;
  problemsText: string;
  solution: string;
  featured: boolean;
  metrics: ProjectMetric[];
  processSteps: ProjectProcessStep[];
};

const emptyForm = (): FormState => ({
  name: '',
  summary: '',
  description: '',
  category: 'Software',
  client: '',
  duration: '',
  teamSize: '',
  status: 'delivered',
  liveDemoUrl: '',
  websiteUrl: '',
  techStackText: '',
  featuresText: '',
  problemsText: '',
  solution: '',
  featured: false,
  metrics: [{ value: '', label: '' }],
  processSteps: [{ title: '', body: '' }],
});

function linesToList(text: string) {
  return text
    .split(/\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function listToLines(list: string[] | undefined) {
  return (list ?? []).join('\n');
}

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
  const [formData, setFormData] = useState<FormState>(emptyForm);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverRemoved, setCoverRemoved] = useState(false);
  const [galleryItems, setGalleryItems] = useState<GalleryEntry[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<{
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } | null>(null);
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
    setFormData(emptyForm());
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

  const buildPayload = () => {
    const metrics = formData.metrics
      .map((m) => ({ value: m.value.trim(), label: m.label.trim() }))
      .filter((m) => m.value && m.label);
    const processSteps = formData.processSteps
      .map((s) => ({ title: s.title.trim(), body: s.body.trim() }))
      .filter((s) => s.title && s.body);

    return {
      name: formData.name.trim(),
      description: formData.description,
      summary: formData.summary.trim(),
      category: formData.category,
      client: formData.client.trim(),
      duration: formData.duration.trim(),
      teamSize: formData.teamSize.trim(),
      status: formData.status,
      liveDemoUrl: formData.liveDemoUrl.trim(),
      websiteUrl: formData.websiteUrl.trim(),
      techStack: linesToList(formData.techStackText),
      features: linesToList(formData.featuresText),
      problems: linesToList(formData.problemsText),
      solution: formData.solution.trim(),
      featured: formData.featured,
      metrics,
      processSteps,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitLoading(true);
    try {
      const newGalleryFiles = galleryItems.filter((g) => g.file).map((g) => g.file!);
      const retainedPaths = galleryItems
        .filter((g) => g.existingPath)
        .map((g) => g.existingPath!);
      const fields = buildPayload();

      if (editingProject) {
        const res = await projectsApi.update(
          editingProject._id,
          {
            ...fields,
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
            ...fields,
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
      summary: project.summary || '',
      description: project.description || '',
      category: project.category || 'Software',
      client: project.client || '',
      duration: project.duration || '',
      teamSize: project.teamSize || '',
      status: project.status || 'delivered',
      liveDemoUrl: project.liveDemoUrl || '',
      websiteUrl: project.websiteUrl || '',
      techStackText: listToLines(project.techStack),
      featuresText: listToLines(project.features),
      problemsText: listToLines(project.problems),
      solution: project.solution || '',
      featured: !!project.featured,
      metrics: project.metrics?.length
        ? project.metrics.map((m) => ({ ...m }))
        : [{ value: '', label: '' }],
      processSteps: project.processSteps?.length
        ? project.processSteps.map((s) => ({ ...s }))
        : [{ title: '', body: '' }],
    });
    setCoverFile(null);
    setCoverRemoved(false);
    revokeGalleryBlob(galleryItems);
    const imgs = project.images ?? [];
    setGalleryItems(
      imgs.map((path, i) => {
        const raw =
          typeof path === 'string'
            ? path
            : path && typeof path === 'object' && 'url' in path
              ? String((path as { url?: string }).url || '')
              : '';
        return {
          id: `ex-${i}-${raw || i}`,
          existingPath: raw || undefined,
          previewUrl: getAssetUrl(path),
        };
      })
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
    setFormData(emptyForm());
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

  const existingCoverUrl =
    editingProject && !coverRemoved ? getDisplayImageUrl(editingProject) : '';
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

  const sectionTitle = (label: string, hint?: string) => (
    <div style={{ margin: 'var(--space-lg) 0 var(--space-sm)' }}>
      <h3 className="admin-section-title" style={{ marginBottom: 'var(--space-2xs)' }}>
        {label}
      </h3>
      {hint ? (
        <p className="admin-lede" style={{ margin: 0 }}>
          {hint}
        </p>
      ) : null}
    </div>
  );

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Portfolio projects</h1>
          <p className="admin-lede">
            Case studies with category, tech stack, features, results, links, and gallery.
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
                    <img
                      src={imgUrl}
                      alt={project.name}
                      style={{ height: '12rem', width: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      className="admin-empty"
                      style={{ minHeight: '12rem', padding: 'var(--space-md)' }}
                    >
                      No cover
                    </div>
                  )}
                  <div className="admin-panel__pad">
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 'var(--space-2xs)',
                        marginBottom: 'var(--space-2xs)',
                      }}
                    >
                      {project.featured && (
                        <span className="admin-badge admin-badge--accent">Featured</span>
                      )}
                      {project.category && (
                        <span className="admin-badge">{project.category}</span>
                      )}
                      {galleryCount > 0 && (
                        <span className="admin-badge">
                          {galleryCount} gallery
                        </span>
                      )}
                    </div>
                    <h3
                      className="admin-section-title"
                      style={{ marginBottom: 'var(--space-2xs)' }}
                    >
                      {project.name}
                    </h3>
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
                      {project.summary?.trim() ||
                        (project.description
                          ? (() => {
                              const p = project.description.replace(/<[^>]*>/g, '').trim();
                              return p
                                ? `${p.slice(0, 150)}${p.length > 150 ? '…' : ''}`
                                : 'n/a';
                            })()
                          : 'n/a')}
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
            style={{ maxWidth: '52rem', maxHeight: '92vh', overflowY: 'auto' }}
          >
            <h2 className="admin-section-title">
              {editingProject ? 'Edit project' : 'New project'}
            </h2>
            <form onSubmit={handleSubmit}>
              {sectionTitle('Basics', 'Name, category, and short summary shown on cards.')}
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Project name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="admin-input"
                  placeholder="e.g. ConvergeIT"
                />
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 'var(--space-md)',
                  marginBottom: 'var(--space-md)',
                }}
              >
                <div className="admin-field">
                  <label className="admin-label">Category</label>
                  <select
                    className="admin-input"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, category: e.target.value }))
                    }
                  >
                    {PROJECT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="admin-field">
                  <label className="admin-label">Status</label>
                  <select
                    className="admin-input"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        status: e.target.value as ProjectStatus,
                      }))
                    }
                  >
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Short summary</label>
                <p className="admin-lede" style={{ marginTop: 0 }}>
                  One or two lines for the project card and hero (plain text).
                </p>
                <textarea
                  className="admin-input"
                  rows={2}
                  value={formData.summary}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, summary: e.target.value }))
                  }
                  placeholder="AI-powered support platform for multi-tenant teams…"
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Full overview</label>
                <p className="admin-lede" style={{ marginTop: 0 }}>
                  Long-form case study copy for the Overview tab.
                </p>
                <RichTextEditor
                  value={formData.description}
                  onChange={(description) =>
                    setFormData((prev) => ({ ...prev, description }))
                  }
                  placeholder="Project overview…"
                  minHeight="180px"
                  enableImageWithCrop
                />
              </div>
              <label
                className="admin-field"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-sm)',
                  marginBottom: 'var(--space-md)',
                }}
              >
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, featured: e.target.checked }))
                  }
                />
                <span className="admin-label" style={{ margin: 0 }}>
                  Featured on Projects page
                </span>
              </label>

              {sectionTitle(
                'Case study meta',
                'Shown in the detail hero (Client, Duration, Team, Status).'
              )}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 'var(--space-md)',
                  marginBottom: 'var(--space-md)',
                }}
              >
                <div className="admin-field">
                  <label className="admin-label">Client</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={formData.client}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, client: e.target.value }))
                    }
                    placeholder="Confidential or client name"
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Duration</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, duration: e.target.value }))
                    }
                    placeholder="e.g. 4 months"
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Team size</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={formData.teamSize}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, teamSize: e.target.value }))
                    }
                    placeholder="e.g. 6 people"
                  />
                </div>
              </div>

              {sectionTitle('Links', 'Live demo and public website (full URLs).')}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 'var(--space-md)',
                  marginBottom: 'var(--space-md)',
                }}
              >
                <div className="admin-field">
                  <label className="admin-label">Live demo URL</label>
                  <input
                    type="url"
                    className="admin-input"
                    value={formData.liveDemoUrl}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, liveDemoUrl: e.target.value }))
                    }
                    placeholder="https://…"
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Website URL</label>
                  <input
                    type="url"
                    className="admin-input"
                    value={formData.websiteUrl}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, websiteUrl: e.target.value }))
                    }
                    placeholder="https://…"
                  />
                </div>
              </div>

              {sectionTitle(
                'Tech & story',
                'One item per line for lists. Used on cards and detail tabs.'
              )}
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Tech stack</label>
                <p className="admin-lede" style={{ marginTop: 0 }}>
                  One technology per line (React, Nest.js, PostgreSQL…).
                </p>
                <textarea
                  className="admin-input"
                  rows={3}
                  value={formData.techStackText}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, techStackText: e.target.value }))
                  }
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Key features</label>
                <p className="admin-lede" style={{ marginTop: 0 }}>
                  One feature per line (shown with checkmarks).
                </p>
                <textarea
                  className="admin-input"
                  rows={4}
                  value={formData.featuresText}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, featuresText: e.target.value }))
                  }
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Problems / challenges</label>
                <p className="admin-lede" style={{ marginTop: 0 }}>
                  One pain point per line for The Problem / Challenges tabs.
                </p>
                <textarea
                  className="admin-input"
                  rows={3}
                  value={formData.problemsText}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, problemsText: e.target.value }))
                  }
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Our solution</label>
                <textarea
                  className="admin-input"
                  rows={3}
                  value={formData.solution}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, solution: e.target.value }))
                  }
                  placeholder="How you solved it…"
                />
              </div>

              {sectionTitle('Results metrics', 'Value + label pairs (e.g. 98% · Response accuracy).')}
              <div style={{ display: 'grid', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                {formData.metrics.map((m, i) => (
                  <div
                    key={`metric-${i}`}
                    style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 'var(--space-sm)' }}
                  >
                    <input
                      className="admin-input"
                      placeholder="98%"
                      value={m.value}
                      onChange={(e) => {
                        const metrics = [...formData.metrics];
                        metrics[i] = { ...metrics[i], value: e.target.value };
                        setFormData((prev) => ({ ...prev, metrics }));
                      }}
                    />
                    <input
                      className="admin-input"
                      placeholder="Response accuracy"
                      value={m.label}
                      onChange={(e) => {
                        const metrics = [...formData.metrics];
                        metrics[i] = { ...metrics[i], label: e.target.value };
                        setFormData((prev) => ({ ...prev, metrics }));
                      }}
                    />
                    <button
                      type="button"
                      className="admin-btn admin-btn--ghost"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          metrics: prev.metrics.filter((_, j) => j !== i),
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      metrics: [...prev.metrics, { value: '', label: '' }],
                    }))
                  }
                >
                  Add metric
                </button>
              </div>

              {sectionTitle('Process steps', 'Optional delivery steps (title + body).')}
              <div style={{ display: 'grid', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                {formData.processSteps.map((s, i) => (
                  <div
                    key={`step-${i}`}
                    className="admin-panel"
                    style={{ padding: 'var(--space-sm)' }}
                  >
                    <input
                      className="admin-input"
                      style={{ marginBottom: 'var(--space-2xs)' }}
                      placeholder="Step title (e.g. Discover)"
                      value={s.title}
                      onChange={(e) => {
                        const processSteps = [...formData.processSteps];
                        processSteps[i] = { ...processSteps[i], title: e.target.value };
                        setFormData((prev) => ({ ...prev, processSteps }));
                      }}
                    />
                    <textarea
                      className="admin-input"
                      rows={2}
                      placeholder="What happens in this step…"
                      value={s.body}
                      onChange={(e) => {
                        const processSteps = [...formData.processSteps];
                        processSteps[i] = { ...processSteps[i], body: e.target.value };
                        setFormData((prev) => ({ ...prev, processSteps }));
                      }}
                    />
                    <button
                      type="button"
                      className="admin-btn admin-btn--ghost"
                      style={{ marginTop: 'var(--space-2xs)' }}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          processSteps: prev.processSteps.filter((_, j) => j !== i),
                        }))
                      }
                    >
                      Remove step
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      processSteps: [...prev.processSteps, { title: '', body: '' }],
                    }))
                  }
                >
                  Add process step
                </button>
              </div>

              {sectionTitle('Media', 'Cover thumbnail and gallery screenshots.')}
              <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="admin-label">Cover image</label>
                <p className="admin-lede" style={{ marginTop: 0 }}>
                  Main thumbnail for cards and the case study hero.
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
                      <img
                        src={displayCoverUrl}
                        alt=""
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
                        {coverFile?.name ?? (existingCoverUrl ? 'Current cover' : '')}
                      </p>
                      {coverFile && (
                        <button
                          type="button"
                          onClick={openCoverCropModal}
                          className="admin-btn admin-btn--ghost"
                        >
                          Crop
                        </button>
                      )}
                      {(coverFile ||
                        (editingProject && existingCoverUrl && !coverRemoved)) && (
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
                  Up to {MAX_GALLERY} screenshots for the detail gallery.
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
                        <img
                          src={g.previewUrl}
                          alt=""
                          style={{ aspectRatio: '1', width: '100%', objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryEntry(g.id)}
                          className="admin-btn admin-btn--danger"
                          style={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            minHeight: 28,
                            padding: '0 6px',
                            fontSize: 'var(--text-xs)',
                          }}
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="admin-modal__actions">
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="admin-btn admin-btn--primary"
                >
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
        message={
          deleteTarget ? `Delete “${deleteTarget.name}”? This cannot be undone.` : ''
        }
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
