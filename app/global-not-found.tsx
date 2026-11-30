import type { Metadata } from 'next';
import Link from 'next/link';
import { NotFoundContent } from '@/components/not-found/NotFoundContent';
import { fontVariables } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Page not found · Cadence',
  description: 'This page does not exist.',
  robots: { index: false },
};

/** Shown for any address that matches no page (status 404). */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-950 font-sans antialiased">
        <header className="px-6 lg:px-10 h-14 flex items-center bg-white border-b border-[#E4E7EC]">
          <Link href="/" className="inline-flex items-center gap-2.5" dir="ltr">
            <svg width="28" height="28" viewBox="0 0 36 36" aria-hidden="true">
              <rect width="36" height="36" rx="9" fill="#0F172A" />
              <g transform="translate(1.8 1.8) scale(0.9)">
                <path d="M 29.08 9.47 A 12.75 12.75 0 1 0 11.40 27.77" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" fill="none" />
                <path d="M 15.10 12.64 A 7.0 7.0 0 1 0 24.80 22.68" stroke="#3B82F6" strokeWidth="4.2" strokeLinecap="round" fill="none" />
                <circle cx="29.08" cy="26.53" r="2.1" fill="#fff" />
              </g>
            </svg>
            <span className="font-display text-lg font-bold tracking-[-0.02em]">Cadence</span>
          </Link>
        </header>
        <main className="flex-1 flex items-center justify-center px-6 py-16">
          <NotFoundContent />
        </main>
      </body>
    </html>
  );
}
