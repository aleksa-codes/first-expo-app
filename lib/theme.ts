import { DarkTheme, DefaultTheme } from 'expo-router/react-navigation';

export const THEME = {
  light: {
    background: '#ffffff',
    foreground: '#0f172a',
    card: '#ffffff',
    popover: '#ffffff',
    primary: '#2563eb',
    secondary: '#f1f5f9',
    muted: '#f1f5f9',
    accent: '#f1f5f9',
    destructive: '#dc2626',
    border: '#e2e8f0',
    input: '#e2e8f0',
    ring: '#2563eb',
    radius: '8px',
  },
  dark: {
    background: '#020617',
    foreground: '#f8fafc',
    card: '#020617',
    popover: '#020617',
    primary: '#60a5fa',
    secondary: '#1e293b',
    muted: '#1e293b',
    accent: '#1e293b',
    destructive: '#991b1b',
    border: '#1e293b',
    input: '#1e293b',
    ring: '#1d4ed8',
    radius: '8px',
  },
} as const;

export const NAV_THEME = {
  light: {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
} as const;
