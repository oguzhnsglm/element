export const THEME = {
  colors: {
    background: '#0b0f16',
    surface: '#111725',
    card: '#161c2a',
    cardAlt: '#1b2233',
    primary: '#7dd3fc',
    primaryDark: '#38bdf8',
    accent: '#c084fc',
    accentSoft: '#2b2140',
    neon: '#5bffb2',
    plasma: '#b388ff',
    text: '#e7ecf8',
    textLight: '#f8fbff',
    muted: '#9aa6bf',
    border: '#233047',
    success: '#22c55e',
    danger: '#ef4444'
  },
  gradients: {
    aurora: ['#0b0f16', '#111725'],
    plasma: ['#7dd3fc', '#c084fc'],
    accent: ['#7dd3fc', '#38bdf8']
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
    color: '#000',
    opacity: 0.25,
    radius: 24,
    offset: { width: 0, height: 10 }
  }
};

export default THEME;
