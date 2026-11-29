import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Page not found · Cadence',
  description: 'This page does not exist.',
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#F6F7F9] text-slate-950 font-sans p-6">
        <main className="text-center max-w-md">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue-700">404</p>
          <h1 className="mt-2 text-2xl font-semibold">This conversation went quiet.</h1>
          <p className="mt-2 text-sm text-slate-600">The page you were looking for does not exist.</p>
          <div className="mt-6 flex justify-center gap-3 text-sm font-medium">
            <Link href="/" className="px-4 py-2 rounded-lg bg-slate-950 text-white">Home</Link>
            <Link href="/workbench" className="px-4 py-2 rounded-lg border border-[#E4E7EC] bg-white">Open the workbench</Link>
          </div>
        </main>
      </body>
    </html>
  );
}
