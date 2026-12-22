import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClinicFlow — dental clinic booking',
  description: 'Online booking by real doctor availability, with an automatic reminder queue and a no-show analysis.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top"><div className="wrap">
          <Link className="logo" href="/">Clinic<span>Flow</span></Link>
          <nav>
            <Link href="/">Book</Link>
            <Link href="/reception">Reception</Link>
            <Link href="/insights">Insights</Link>
          </nav>
        </div></header>
        <main className="wrap">{children}</main>
        <footer className="wrap">ClinicFlow — a working demo for a two-chair dental practice in Cairo. Times are Africa/Cairo.</footer>
      </body>
    </html>
  );
}
