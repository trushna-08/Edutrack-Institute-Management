import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        canvas: 'rgb(var(--color-canvas) / <alpha-value>)',
        surface: {
          DEFAULT: 'rgb(var(--color-surface) / <alpha-value>)',
          subtle: 'rgb(var(--color-surface-subtle) / <alpha-value>)',
          hover: 'rgb(var(--color-surface-hover) / <alpha-value>)',
        },
        border: {
          DEFAULT: 'rgb(var(--color-border) / <alpha-value>)',
          strong: 'rgb(var(--color-border-strong) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--color-ink) / <alpha-value>)',
          secondary: 'rgb(var(--color-ink-secondary) / <alpha-value>)',
          muted: 'rgb(var(--color-ink-muted) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--color-accent) / <alpha-value>)',
          hover: 'rgb(var(--color-accent-hover) / <alpha-value>)',
          subtle: 'rgb(var(--color-accent-subtle) / <alpha-value>)',
          foreground: 'rgb(var(--color-accent-fg) / <alpha-value>)',
        },
        footer: {
          DEFAULT: 'rgb(var(--color-footer-bg) / <alpha-value>)',
          foreground: 'rgb(var(--color-footer-fg) / <alpha-value>)',
          muted: 'rgb(var(--color-footer-muted) / <alpha-value>)',
          border: 'rgb(var(--color-footer-border) / <alpha-value>)',
        },
        status: {
          active: {
            bg: 'rgb(var(--color-status-active-bg) / <alpha-value>)',
            text: 'rgb(var(--color-status-active-text) / <alpha-value>)',
            border: 'rgb(var(--color-status-active-border) / <alpha-value>)',
          },
          upcoming: {
            bg: 'rgb(var(--color-status-upcoming-bg) / <alpha-value>)',
            text: 'rgb(var(--color-status-upcoming-text) / <alpha-value>)',
            border: 'rgb(var(--color-status-upcoming-border) / <alpha-value>)',
          },
          completed: {
            bg: 'rgb(var(--color-status-completed-bg) / <alpha-value>)',
            text: 'rgb(var(--color-status-completed-text) / <alpha-value>)',
            border: 'rgb(var(--color-status-completed-border) / <alpha-value>)',
          },
          unknown: {
            bg: 'rgb(var(--color-status-unknown-bg) / <alpha-value>)',
            text: 'rgb(var(--color-status-unknown-text) / <alpha-value>)',
            border: 'rgb(var(--color-status-unknown-border) / <alpha-value>)',
          },
          danger: {
            bg: 'rgb(var(--color-danger-bg) / <alpha-value>)',
            text: 'rgb(var(--color-danger-text) / <alpha-value>)',
            border: 'rgb(var(--color-danger-border) / <alpha-value>)',
          },
        },
      },
      borderRadius: {
        card: '12px',
        control: '8px',
        badge: '9999px',
      },
      spacing: {
        sidebar: '240px',
        'sidebar-collapsed': '72px',
        'bottom-nav': '64px',
        touch: '44px',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(11 27 54 / 0.05), 0 1px 3px 0 rgb(11 27 54 / 0.04)',
        'accent-glow': '0 1px 2px 0 rgb(11 27 54 / 0.14), 0 6px 18px -6px rgb(var(--color-accent) / 0.32)',
        panel: '0 24px 48px -12px rgb(11 27 54 / 0.25), 0 0 0 1px rgb(var(--color-border))',
        toast: '0 12px 28px -8px rgb(11 27 54 / 0.22), 0 0 0 1px rgb(var(--color-border))',
      },
      transitionDuration: {
        fast: '150ms',
        base: '200ms',
      },
    },
  },
  plugins: [],
};

export default config;
