export const metadata = {
  title: 'JEEVAN - Nepal Disaster Intelligence & Emergency Response Platform',
  description: 'Real-time disaster monitoring, incident reporting, and emergency response coordination for Nepal',
  keywords: ['Nepal', 'disaster', 'emergency', 'response', 'incident', 'BIPAD', 'hazard', 'map'],
  authors: [{ name: 'JEEVAN Team' }],
  openGraph: {
    title: 'JEEVAN - Nepal Disaster Intelligence & Emergency Response Platform',
    description: 'Real-time disaster monitoring, incident reporting, and emergency response coordination for Nepal',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-slate-950 text-slate-100 antialiased font-sans">
        {children}
      </body>
    </html>
  )
}