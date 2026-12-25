/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },

        /* ── Direction D tokens ──────────────────────────────────────
           ink      primary text          sub      secondary text
           muted-ink tertiary text        hair     every separation
           brand    the single accent     tint     accent at 8%
           canvas   page ground behind cards                            */
        ink: 'var(--ink)',
        sub: 'var(--ink-2)',
        'muted-ink': 'var(--muted-ink)',
        hair: 'var(--hairline)',
        canvas: 'var(--canvas)',
        brand: {
          DEFAULT: 'var(--brand)',
          ink: 'var(--brand-ink)',
          tint: 'var(--accent-tint)',
          hair: 'var(--accent-hair)',
        },
        track: 'var(--track)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        xl: '1rem',
        '2xl': '1.125rem',
      },
      fontFamily: {
        digits: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
        arabic: ['IBM Plex Sans Arabic', 'system-ui', 'sans-serif'],
        english: ['IBM Plex Sans Arabic', 'system-ui', 'sans-serif'],
        sans: ['IBM Plex Sans Arabic', 'system-ui', 'sans-serif'],
      },

      /* Type scale, real sizes and weights used across the app. */
      fontSize: {
        micro: ['0.625rem', { lineHeight: '1.5', letterSpacing: '0.06em' }],   /* 10px  label */
        label: ['0.6875rem', { lineHeight: '1.5' }],                            /* 11px  meta  */
        'body-sm': ['0.71875rem', { lineHeight: '1.6' }],                       /* 11.5  dense body */
        body: ['0.8125rem', { lineHeight: '1.6' }],                             /* 13px  body  */
        title: ['0.875rem', { lineHeight: '1.4' }],                             /* 14px  row title */
        head: ['1.125rem', { lineHeight: '1.35' }],                             /* 18px  section */
        display: ['1.9375rem', { lineHeight: '1' }],                            /* 31px  figure */
      },

      /* No elevation in the product: hairlines carry every separation.
         Only overlays (dialog, sheet, dropdown) keep a whisper of one. */
      boxShadow: {
        none: 'none',
        '2xs': 'none',
        xs: 'none',
        sm: 'none',
        DEFAULT: '0 1px 2px rgba(15, 17, 21, 0.04)',
        md: '0 1px 2px rgba(15, 17, 21, 0.05)',
        lg: '0 12px 32px -16px rgba(15, 17, 21, 0.20)',
        xl: '0 16px 40px -20px rgba(15, 17, 21, 0.22)',
        '2xl': '0 20px 48px -24px rgba(15, 17, 21, 0.24)',
        inner: 'inset 0 0 0 1px rgba(15, 17, 21, 0.04)',
      },
      /* No live backdrop filters anywhere. */
      backdropBlur: {
        none: '0',
        sm: '0',
        DEFAULT: '0',
        md: '0',
        lg: '0',
        xl: '0',
        '2xl': '0',
        '3xl': '0',
      },
      backdropSaturate: { 0: '0', 50: '1', 100: '1', 150: '1', 200: '1' },

      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
