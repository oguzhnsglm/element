export const THEME = {
  colors: {
    background: '#dfe8ff',
    surface: '#eff3ff',
    card: '#ffffff',
    cardAlt: '#eef5ff',
    primary: '#4054ff',
    primaryDark: '#1b2fbf',
    accent: '#ffb347',
    accentSoft: '#ffe0b2',
    neon: '#5bffb2',
    plasma: '#b388ff',
    text: '#0f172a',
    textLight: '#f8fbff',
    muted: '#5c6c8c',
    border: '#c9d4f6',
    success: '#0a9c68',
    danger: '#e04b5a'
  },
  gradients: {
    aurora: ['#dfe8ff', '#f9e6ff'],
    plasma: ['#4054ff', '#b388ff'],
    accent: ['#ffb347', '#ffd37a']
  },
  spacing: value => value * 8,
  radius: 18,
  fontSizes: {
    display: 34,
    title: 24,
    subtitle: 18,
    body: 16,
    small: 14,
    micro: 12
  },
  shadow: {
    color: '#0f172a',
    opacity: 0.1,
    radius: 18,
    offset: { width: 0, height: 8 }
  }
};

export default THEME;
