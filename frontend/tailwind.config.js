/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        background: 'oklch(var(--background-ch) / <alpha-value>)',
        foreground: 'oklch(var(--foreground-ch) / <alpha-value>)',
        card: {
          DEFAULT: 'oklch(var(--card-ch) / <alpha-value>)',
          foreground: 'oklch(var(--card-foreground-ch) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'oklch(var(--popover-ch) / <alpha-value>)',
          foreground: 'oklch(var(--popover-foreground-ch) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'oklch(var(--primary-ch) / <alpha-value>)',
          foreground: 'oklch(var(--primary-foreground-ch) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'oklch(var(--secondary-ch) / <alpha-value>)',
          foreground: 'oklch(var(--secondary-foreground-ch) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'oklch(var(--muted-ch) / <alpha-value>)',
          foreground: 'oklch(var(--muted-foreground-ch) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'oklch(var(--accent-ch) / <alpha-value>)',
          foreground: 'oklch(var(--accent-foreground-ch) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'oklch(var(--destructive-ch) / <alpha-value>)',
          foreground: 'oklch(var(--destructive-foreground-ch) / <alpha-value>)',
        },
        border: 'oklch(var(--border-ch) / <alpha-value>)',
        input: 'oklch(var(--input-ch) / <alpha-value>)',
        ring: 'oklch(var(--ring-ch) / <alpha-value>)',
        sidebar: {
          DEFAULT: 'oklch(var(--sidebar-ch) / <alpha-value>)',
          foreground: 'oklch(var(--sidebar-foreground-ch) / <alpha-value>)',
          primary: 'oklch(var(--sidebar-primary-ch) / <alpha-value>)',
          'primary-foreground': 'oklch(var(--sidebar-primary-foreground-ch) / <alpha-value>)',
          accent: 'oklch(var(--sidebar-accent-ch) / <alpha-value>)',
          'accent-foreground': 'oklch(var(--sidebar-accent-foreground-ch) / <alpha-value>)',
          border: 'oklch(var(--sidebar-border-ch) / <alpha-value>)',
          ring: 'oklch(var(--sidebar-ring-ch) / <alpha-value>)',
        },
        brand: {
          50: 'oklch(0.97 0.014 254.6 / <alpha-value>)',
          100: 'oklch(0.932 0.032 255.6 / <alpha-value>)',
          500: 'oklch(0.546 0.215 262.9 / <alpha-value>)',
          600: 'oklch(0.488 0.217 264.4 / <alpha-value>)',
          700: 'oklch(0.424 0.199 265.6 / <alpha-value>)',
          900: 'oklch(0.32 0.12 265.5 / <alpha-value>)',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      opacity: {
        8: '0.08',
        85: '0.85',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      },
    },
  },
  plugins: [],
};
