import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { LoadingBar } from '@/components/ui/loading-progress';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#2563EB',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'ClickPe - Personalized Loan Recommendations',
    template: '%s | ClickPe',
  },
  description:
    'Find the best loan products tailored to your needs with AI-powered recommendations. Compare rates, eligibility, and features from top banks.',
  keywords: [
    'loan',
    'personal loan',
    'loan products',
    'loan comparison',
    'loan recommendations',
    'loan eligibility',
    'credit score',
    'loan rates',
    'bank loans',
  ],
  authors: [{ name: 'ClickPe' }],
  creator: 'ClickPe',
  publisher: 'ClickPe',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      {
        url: '/logo.png',
        type: 'image/png',
        sizes: '32x32',
      },
      {
        url: '/logo.png',
        type: 'image/png',
        sizes: '192x192',
      },
    ],
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    title: 'ClickPe - Personalized Loan Recommendations',
    description:
      'Find the best loan products tailored to your needs with AI-powered recommendations. Compare rates, eligibility, and features from top banks.',
    siteName: 'ClickPe',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 1200,
        alt: 'ClickPe Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ClickPe - Personalized Loan Recommendations',
    description:
      'Find the best loan products tailored to your needs with AI-powered recommendations.',
    images: ['/logo.png'],
    creator: '@clickpe',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Add your verification codes when ready
    // google: 'your-google-verification-code',
    // yandex: 'your-yandex-verification-code',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/logo.png" type="image/png" sizes="32x32" />
        <link rel="icon" href="/logo.png" type="image/png" sizes="192x192" />
        <link rel="shortcut icon" href="/logo.png" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <meta name="theme-color" content="#2563EB" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background`}
      >
        <LoadingBar />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-lg"
        >
          Skip to main content
        </a>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
