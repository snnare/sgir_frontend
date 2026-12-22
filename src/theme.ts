import { createTheme, type PaletteMode } from '@mui/material';

declare module '@mui/material/styles' {
  interface PaletteColor {
    lighter?: string;
  }
  interface SimplePaletteColorOptions {
    lighter?: string;
  }
}

export const getTheme = (mode: PaletteMode) => createTheme({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          // Light Mode: Papel limpio y texto negro profundo
          primary: { main: '#18181b', light: '#3f3f46', dark: '#09090b', lighter: '#f4f4f5' },
          success: { main: '#16a34a', light: '#4ade80', dark: '#15803d', lighter: '#dcfce7' },
          warning: { main: '#d97706', light: '#fbbf24', dark: '#b45309', lighter: '#fef3c7' },
          error: { main: '#dc2626', light: '#f87171', dark: '#b91c1c', lighter: '#fee2e2' },
          info: { main: '#2563eb', light: '#60a5fa', dark: '#1d4ed8', lighter: '#dbeafe' },
          background: { default: '#ffffff', paper: '#ffffff' },
          text: { primary: '#09090b', secondary: '#71717a' },
          divider: '#e4e4e7', // Zinc 200
        }
      : {
          // Dark Mode: Carbono y texto suave (No negro puro para evitar fatiga)
          primary: { main: '#fafafa', light: '#ffffff', dark: '#e4e4e7', lighter: 'rgba(250, 250, 250, 0.12)' },
          success: { main: '#22c55e', light: '#4ade80', dark: '#86efac', lighter: 'rgba(34, 197, 94, 0.16)' },
          warning: { main: '#f59e0b', light: '#fbbf24', dark: '#fcd34d', lighter: 'rgba(245, 158, 11, 0.16)' },
          error: { main: '#ef4444', light: '#f87171', dark: '#fca5a5', lighter: 'rgba(239, 68, 68, 0.16)' },
          info: { main: '#3b82f6', light: '#60a5fa', dark: '#93c5fd', lighter: 'rgba(59, 130, 246, 0.16)' },
          background: { default: '#09090b', paper: '#09090b' },
          text: { primary: '#fafafa', secondary: '#a1a1aa' },
          divider: '#27272a', // Zinc 800
        }),
  },
  typography: {
    fontFamily: '"Inter", "system-ui", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.05em' },
    h5: { fontWeight: 600, letterSpacing: '-0.02em' },
    button: {
      textTransform: 'none',
      fontWeight: 500,
      letterSpacing: '0.01em',
    },
  },
  shape: {
    borderRadius: 6, // Bordes un poco más cerrados y técnicos
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          // Suavizado de fuentes para ese look "premium"
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        '@keyframes fadeIn': {
          from: { opacity: 0, transform: 'translateY(6px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          // En lugar de sombras, usamos bordes sutiles
          border: `1px solid ${mode === 'light' ? '#e4e4e7' : '#27272a'}`,
          boxShadow: 'none',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        size: 'small', // Inputs más compactos y técnicos
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
      variants: [
        ...(mode === 'dark'
          ? [
              {
                props: { variant: 'contained' as const, color: 'primary' as const },
                style: {
                  // Botón primario blanco en fondo oscuro sin afectar outlined/text/error/success
                  backgroundColor: '#fafafa',
                  color: '#09090b',
                  '&:hover': {
                    backgroundColor: '#e4e4e7',
                  },
                },
              },
            ]
          : []),
      ],
    },
  },
});
