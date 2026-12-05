import type { Metadata, Viewport } from 'next';
import { DM_Sans } from 'next/font/google';
import { Shell } from '@/components/Shell';
import './globals.css';

const font = DM_Sans({ subsets: ['latin'], variable: '--font', display: 'swap' });

export const metadata: Metadata = {
  title: 'Azubi-Trainer',
  description: 'Lernen und üben für die Ausbildung: Theorie, Übungen, SPS-Trainer und Zeichnen nach Lernfeldern.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// applies a saved colour theme before the first paint, so the page does not flash
const themeScript = `try{var t=JSON.parse(localStorage.getItem('azubi-platform:v1')||'{}').theme;if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={font.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
