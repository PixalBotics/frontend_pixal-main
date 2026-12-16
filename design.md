# Design: Pixalbotics Admin

The locked system for admin app screens. Marketing site keeps its own `globals.css` DNA; admin reads these tokens via `src/app/admin/admin.css`.

## System
- Genre: modern-minimal
- Shape: app screen
- Theme: Cobalt (deal 3/3)
- Axes: light/grotesk-sans/cool · posture: restrained

## Tokens
`src/app/tokens.css` is the source of truth. Roles:

```css
:root {
  --color-paper: oklch(98.6% 0.005 250);
  --color-ink: oklch(21% 0.028 262);
  --color-muted: oklch(50% 0.018 258);
  --color-accent: oklch(52% 0.19 258);
  --font-display: "Familjen Grotesk", system-ui, sans-serif;
  --font-body: "IBM Plex Sans", system-ui, sans-serif;
  --font-outlier: "JetBrains Mono", ui-monospace, monospace;
  --radius-card: 8px;
  --radius-input: 6px;
}
```

## Controls
Keycap primary (`.admin-btn--primary`), quiet ghost, danger text. Inputs cut at `--radius-input`. Tables ruled full width. Graphite sidebar for nav only.

## Exports
- Tokens: `src/app/tokens.css`
- Base (scaffold): `src/app/base.css` (not imported on marketing body)
- Admin UI: `src/app/admin/admin.css`
