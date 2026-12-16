/** Shared motion tokens — GPU-friendly opacity + transform only */
export const PB_EASE = [0.22, 1, 0.36, 1] as const;

export const PB_DURATION = {
  fast: 0.45,
  base: 0.55,
  slow: 0.7,
} as const;

export const PB_VIEWPORT = {
  once: true,
  amount: 0.2,
  margin: '0px 0px -10% 0px',
} as const;
