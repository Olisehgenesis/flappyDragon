import type { Metadata } from 'next'
import '../styles/globals.css'

export const metadata: Metadata = {
  title: 'Flappy Dragon',
  description: 'Play Flappy Dragon. A remake of popular game flappy bird in dragon style for Game of Thrones.',
  keywords: 'flappybird,flappy,bird,dragon,flappydragon,html,html5,css,css3,js,javascript,jquery,gameofthrones,thrones,game,briefkani,open,source,opensource,wikiofthrones',
  authors: [{ name: 'Nebez Briefkani' }],
  openGraph: {
    title: 'Flappy Dragon',
    description: 'Play Flappy Dragon. A remake of popular game flappy bird in dragon style for Game of Thrones.',
    type: 'website',
    images: ['/assets/flappydragon_thumb.png'],
    url: 'http://flappydragon.attim.in/',
    siteName: 'Flappy Dragon',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

