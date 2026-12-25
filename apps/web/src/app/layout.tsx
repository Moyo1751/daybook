import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Daybook',
  description: 'Book appointments with small service businesses.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
