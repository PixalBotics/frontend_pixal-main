/** Official-ish brand accents for technology icon hover glow */
export const TECH_BRAND_COLORS: Record<string, string> = {
  React: '#61DAFB',
  'Next.js': '#FFFFFF',
  'Node.js': '#339933',
  NestJS: '#E0234E',
  TypeScript: '#3178C6',
  GoHighLevel: '#FF6B35',
  PostgreSQL: '#4169E1',
  MongoDB: '#47A248',
  Flutter: '#02569B',
  Firebase: '#FFCA28',
  Supabase: '#3ECF8E',
  Python: '#3776AB',
  n8n: '#EA4B71',
  Vercel: '#FFFFFF',
  'Google Cloud': '#4285F4',
  Docker: '#2496ED',
  Stripe: '#635BFF',
  Figma: '#F24E1E',
};

export function getTechBrandColor(name: string): string {
  return TECH_BRAND_COLORS[name] ?? '#7657F6';
}
