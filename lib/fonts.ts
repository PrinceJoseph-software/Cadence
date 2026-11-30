import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';

/** The site's fonts, shared by every page layout and the 404 page. */
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
  // Headlines: preloaded so the large hero text does not shift when the font arrives.
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
  // Body text: preloaded so paragraphs do not re-wrap (layout shift) when the font arrives.
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
  // Code and numbers only: loaded on use, so it does not compete with the first paint.
  preload: false,
});

export const fontVariables = `${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`;
