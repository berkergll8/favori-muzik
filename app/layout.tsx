import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'favori — Senin şarkın. Onun hikâyesi.',
  description: 'En sevdiğin şarkıyı bul. Albümünü, müzik türünü ve Last.fm dinlenme verilerini keşfet.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}
