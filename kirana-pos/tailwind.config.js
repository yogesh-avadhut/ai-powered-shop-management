export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // ─── These map to CSS variables set by ThemeContext ───────────────────
        // Change theme → these colors change everywhere automatically
        primary: {
          DEFAULT: 'var(--primary)',
          dark:    'var(--primary-dark)',
          light:   'var(--primary-light)',
        },
        sidebar: {
          bg:     'var(--sidebar-bg)',
          hover:  'var(--sidebar-hover)',
          active: 'var(--sidebar-active)',
          text:   'var(--sidebar-text)',
        },
        // ─── Keep these as normal Tailwind colors (don't change with theme) ───
        // slate, gray, red, green, amber etc. stay as they are
      }
    }
  },
  plugins: []
}
