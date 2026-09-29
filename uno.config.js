import { defineConfig, presetWind3 } from 'unocss';

export default defineConfig({
  presets: [presetWind3({ preflight: false })],
  theme: {
    colors: {
      accent: 'var(--ghost-accent)',
      'on-accent': 'var(--ghost-on-accent)',
      border: 'var(--ghost-border)',
      muted: 'var(--ghost-muted)',
      ink: 'var(--ghost-ink)',
      background: 'var(--ghost-background)',
      surface: 'var(--ghost-surface)',
      hover: 'var(--ghost-hover)',
      soft: 'var(--ghost-soft)',
      danger: 'var(--ghost-danger)',
      focus: 'var(--ghost-focus)',
      'switch-track': 'var(--ghost-switch-track)',
      'switch-thumb': 'var(--ghost-switch-thumb)',
      'tooltip-background': 'var(--ghost-tooltip-background)',
      'tooltip-text': 'var(--ghost-tooltip-text)',
      backdrop: 'var(--ghost-backdrop)',
      'shadow-color': 'var(--ghost-shadow-color)',
    },
  },
});
