import type { Project, ProjectMetric } from '@/api';

export const PROJECT_FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Web Apps', keys: ['web', 'saas', 'dashboard', 'next', 'react', 'portal'] },
  { id: 'mobile', label: 'Mobile Apps', keys: ['mobile', 'ios', 'android', 'app'] },
  { id: 'ai', label: 'AI / ML', keys: ['ai', 'ml', 'gpt', 'llm', 'rag', 'chat', 'automation'] },
  { id: 'crm', label: 'CRM / GHL', keys: ['crm', 'gohighlevel', 'ghl', 'sales'] },
  { id: 'ecommerce', label: 'E-Commerce', keys: ['ecommerce', 'e-commerce', 'shop', 'store', 'retail'] },
] as const;

export const PROJECT_CATEGORIES = [
  'Web Apps',
  'Mobile Apps',
  'AI / ML',
  'CRM / GHL',
  'E-Commerce',
  'SaaS',
  'Software',
] as const;

export const PROJECT_STATUSES = [
  { value: 'delivered', label: 'Delivered' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'planned', label: 'Planned' },
] as const;

const TECH_KEYWORDS = [
  'React',
  'Next.js',
  'Node.js',
  'TypeScript',
  'Nest.js',
  'PostgreSQL',
  'MongoDB',
  'Docker',
  'Python',
  'GoHighLevel',
  'AI',
] as const;

export function plainText(html: string | undefined) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function haystack(project: Project) {
  return `${project.name} ${project.summary ?? ''} ${plainText(project.description)}`.toLowerCase();
}

function guessCategory(project: Project) {
  const text = haystack(project);
  for (const filter of PROJECT_FILTERS) {
    if (filter.id === 'all') continue;
    if (filter.keys.some((k) => text.includes(k))) return filter.label;
  }
  return 'Software';
}

export function projectCategory(project: Project) {
  return project.category?.trim() || guessCategory(project);
}

/** Alias used by listing/detail pages */
export const inferCategory = projectCategory;

export function inferFilterId(project: Project) {
  const cat = projectCategory(project).toLowerCase();
  for (const filter of PROJECT_FILTERS) {
    if (filter.id === 'all') continue;
    if (filter.label.toLowerCase() === cat) return filter.id;
    if (filter.keys.some((k) => cat.includes(k))) return filter.id;
  }
  const text = haystack(project);
  for (const filter of PROJECT_FILTERS) {
    if (filter.id === 'all') continue;
    if (filter.keys.some((k) => text.includes(k))) return filter.id;
  }
  return 'web';
}

function guessTech(project: Project) {
  const text = haystack(project);
  const hits = TECH_KEYWORDS.filter((t) => text.includes(t.toLowerCase()));
  if (hits.length >= 2) return hits.slice(0, 4);
  return ['React', 'Node.js', 'TypeScript'].slice(0, 3);
}

export function projectTech(project: Project) {
  if (project.techStack?.length) return project.techStack.slice(0, 8);
  return guessTech(project);
}

export const inferTech = projectTech;

function guessFeatures(project: Project) {
  const text = plainText(project.description);
  const parts = text
    .split(/[.\n•|;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 24 && s.length < 100)
    .slice(0, 6);
  if (parts.length >= 3) return parts;
  return [
    'Custom product architecture',
    'Responsive web & mobile experience',
    'Secure API integrations',
    'Production-ready delivery',
  ];
}

export function projectFeatures(project: Project) {
  if (project.features?.length) return project.features;
  return guessFeatures(project);
}

export const inferHighlights = projectFeatures;

export function projectProblems(project: Project) {
  if (project.problems?.length) return project.problems;
  return projectFeatures(project)
    .slice(0, 4)
    .map((h) =>
      h.toLowerCase().startsWith('no ') || h.toLowerCase().includes('lack')
        ? h
        : `Needed a clearer path for: ${h.charAt(0).toLowerCase()}${h.slice(1)}`
    );
}

export const inferProblems = projectProblems;

export function dekFromHtml(html: string | undefined, max = 160): string {
  const text = plainText(html);
  if (!text) return '';
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function projectSummary(project: Project, max = 180) {
  if (project.summary?.trim()) {
    const s = project.summary.trim();
    return s.length <= max ? s : `${s.slice(0, max - 1).trim()}…`;
  }
  return dekFromHtml(project.description, max);
}

/** Prefer DB metrics; else pull % / Nx from description. */
export function projectMetrics(project: Project): ProjectMetric[] {
  if (project.metrics?.length) return project.metrics.slice(0, 6);
  const text = plainText(project.description);
  const found: ProjectMetric[] = [];
  const re = /(\d+(?:\.\d+)?%|\d+(?:\.\d+)?x)\s+([A-Za-z][\w\s/-]{2,40})/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) && found.length < 3) {
    found.push({ value: m[1], label: m[2].trim() });
  }
  return found;
}

export const extractMetrics = projectMetrics;
