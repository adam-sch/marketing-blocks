import { Inter, Lato, Outfit } from 'next/font/google';
import type { ReactNode } from 'react';

const outfit = Outfit({ subsets: ['latin'], variable: '--mb-font-display' });
const inter = Inter({ subsets: ['latin'], variable: '--mb-font-heading' });
const lato = Lato({ subsets: ['latin'], weight: ['400', '700'], variable: '--mb-font-body' });

/** The document shell shared by the site and the embedded Studio. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable} ${lato.variable}`}>
      <body>{children}</body>
    </html>
  );
}
