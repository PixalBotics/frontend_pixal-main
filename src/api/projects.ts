import { api } from './client';
import { API_ENDPOINTS, getAssetUrl, getDisplayImageUrl } from './config';
import { normalizeBackendPagination, pickRawPagination } from '@/lib/pagination';

/**
 * Card / hero image: API coverImageUrl (or legacy cover fields), else first gallery URL.
 */
export function getProjectDisplayImage(project: Project | undefined | null): string {
  if (!project) return '';
  const cover = getDisplayImageUrl(project);
  if (cover) return cover;
  const first = project.images?.[0];
  return first ? getAssetUrl(first) : '';
}

export type ProjectStatus = 'delivered' | 'in-progress' | 'planned';

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectProcessStep {
  title: string;
  body: string;
}

export interface Project {
  _id: string;
  name: string;
  description?: string;
  summary?: string;
  category?: string;
  client?: string;
  duration?: string;
  teamSize?: string;
  status?: ProjectStatus;
  liveDemoUrl?: string;
  websiteUrl?: string;
  techStack?: string[];
  features?: string[];
  problems?: string[];
  solution?: string;
  processSteps?: ProjectProcessStep[];
  metrics?: ProjectMetric[];
  featured?: boolean;
  /** Primary cover from API (e.g. Cloudinary full URL) */
  coverImageUrl?: string;
  /** Legacy / alternate cover fields */
  image?: string;
  imageUrl?: string;
  coverImage?: string;
  /** Gallery image paths or full URLs (max 10) */
  images?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectData {
  name: string;
  description?: string;
  summary?: string;
  category?: string;
  client?: string;
  duration?: string;
  teamSize?: string;
  status?: ProjectStatus;
  liveDemoUrl?: string;
  websiteUrl?: string;
  techStack?: string[];
  features?: string[];
  problems?: string[];
  solution?: string;
  processSteps?: ProjectProcessStep[];
  metrics?: ProjectMetric[];
  featured?: boolean;
  coverImage?: File;
  /** New gallery files (max 10 total per API) */
  images?: File[];
}

export interface UpdateProjectData extends CreateProjectData {
  /**
   * Paths/URLs of existing gallery images that should stay after update.
   * Send [] to clear all existing gallery images (backend-dependent).
   */
  retainedGallery?: string[];
  /** When true, ask backend to remove cover/thumbnail */
  removeCover?: boolean;
}

export interface ProjectListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  category?: string;
  featured?: boolean;
}

function appendGalleryFiles(formData: FormData, files: File[] | undefined) {
  if (!files?.length) return;
  for (const file of files) {
    formData.append('images', file);
  }
}

function appendProjectFields(formData: FormData, data: CreateProjectData) {
  formData.append('name', data.name);
  if (data.description != null) formData.append('description', data.description);
  if (data.summary != null) formData.append('summary', data.summary);
  if (data.category) formData.append('category', data.category);
  if (data.client != null) formData.append('client', data.client);
  if (data.duration != null) formData.append('duration', data.duration);
  if (data.teamSize != null) formData.append('teamSize', data.teamSize);
  if (data.status) formData.append('status', data.status);
  if (data.liveDemoUrl != null) formData.append('liveDemoUrl', data.liveDemoUrl);
  if (data.websiteUrl != null) formData.append('websiteUrl', data.websiteUrl);
  if (data.solution != null) formData.append('solution', data.solution);
  if (data.featured != null) formData.append('featured', data.featured ? 'true' : 'false');
  if (data.techStack) formData.append('techStack', JSON.stringify(data.techStack));
  if (data.features) formData.append('features', JSON.stringify(data.features));
  if (data.problems) formData.append('problems', JSON.stringify(data.problems));
  if (data.metrics) formData.append('metrics', JSON.stringify(data.metrics));
  if (data.processSteps) formData.append('processSteps', JSON.stringify(data.processSteps));
  if (data.coverImage) formData.append('coverImage', data.coverImage);
  appendGalleryFiles(formData, data.images);
}

// Projects API — multipart portfolio fields + coverImage + images[]
export const projectsApi = {
  getAll: async (params?: ProjectListParams) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.category) queryParams.append('category', params.category);
    if (params?.featured) queryParams.append('featured', 'true');

    const queryString = queryParams.toString();
    const endpoint = queryString ? `${API_ENDPOINTS.PROJECTS}?${queryString}` : API_ENDPOINTS.PROJECTS;

    const response = await api.get<{ projects?: Project[] }>(endpoint);
    const data = (response.data ?? {}) as Record<string, unknown>;
    const projects = Array.isArray(data.projects) ? (data.projects as Project[]) : [];
    const raw = pickRawPagination(response, data);
    const pagination = normalizeBackendPagination(raw, params?.limit);
    return {
      ...response,
      data: { projects },
      pagination,
    };
  },

  getById: async (id: string) => {
    const response = await api.get<{ project: Project }>(API_ENDPOINTS.PROJECT_BY_ID(id));
    return response;
  },

  create: async (data: CreateProjectData, token: string) => {
    const formData = new FormData();
    appendProjectFields(formData, data);
    return api.post<{ project: Project }>(API_ENDPOINTS.PROJECTS, formData, token, true);
  },

  update: async (id: string, data: UpdateProjectData, token: string) => {
    const formData = new FormData();
    appendProjectFields(formData, data);
    if (data.removeCover) formData.append('removeCover', 'true');
    if (data.retainedGallery !== undefined) {
      formData.append('retainedGallery', JSON.stringify(data.retainedGallery));
    }
    return api.put<{ project: Project }>(API_ENDPOINTS.PROJECT_BY_ID(id), formData, token, true);
  },

  delete: async (id: string, token: string) => {
    return api.delete(API_ENDPOINTS.PROJECT_BY_ID(id), token);
  },
};
