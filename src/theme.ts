import type { Theme } from '@luport/site-kit/Base.astro';

// Luport hub style (same look as luport.de): deep space, monospace, pale-blue neon.
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export const theme = {
  bg: '#05060a',
  fg: '#c7d0d9',
  accent: '#7db8ff',
  muted: '#7e8a97',
  fontHeading: MONO,
  fontBody: MONO,
} satisfies Theme;
