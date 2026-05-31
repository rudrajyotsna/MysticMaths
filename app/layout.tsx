import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mystic Maths',
  description: 'A numerology voice bot for reflective guidance.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
