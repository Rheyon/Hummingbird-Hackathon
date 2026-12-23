import { Navbar } from '@/components/layout/Navbar';
import '@/app/globals.css';

export const metadata = {
  title: 'JEEVAN',
  description: 'Real-time disaster monitoring, incident reporting, and emergency response coordination for Nepal',
  keywords: ['Nepal', 'disaster', 'emergency', 'response', 'incident', 'BIPAD', 'hazard', 'map'],
  authors: [{ name: 'JEEVAN Team' }],
  openGraph: {
    title: 'JEEVAN',
    description: 'Real-time disaster monitoring, incident reporting, and emergency response coordination for Nepal',
    type: 'website',
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main id="main-content">
          {children}
        </main>
      </body>
    </html>
  )
}