import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import { AppProviders } from '@/components/providers/AppProviders';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cadence — Conversational Dynamics & Reply Intelligence',
  description:
    'Decode conversational tone, track behavioral shifts in real time, and craft optimal replies backed by 5D dynamical state vectors and Markov transition policies.',
  openGraph: {
    title: 'Cadence — Conversational Dynamics & Reply Intelligence',
    description:
      'Decode conversational tone, track behavioral shifts in real time, and craft optimal replies backed by 5D dynamical state vectors and Markov transition policies.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cadence — Conversational Dynamics & Reply Intelligence',
    description:
      'Decode conversational tone, track behavioral shifts in real time, and craft optimal replies backed by 5D dynamical state vectors and Markov transition policies.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#F6F7F9] text-slate-950 font-sans antialiased selection:bg-blue-100 selection:text-blue-950"
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
