import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: 'KamiCut · Anime Loop Generator',
  description:
    'Compose stylized anime video loops with parallax motion, cinematic palettes, and WebM export directly in the browser.',
  openGraph: {
    title: 'KamiCut · Anime Loop Generator',
    description:
      'Compose stylized anime video loops with parallax motion, cinematic palettes, and WebM export directly in the browser.',
    images: [
      {
        url: '/opengraph.png',
        width: 1200,
        height: 630,
        alt: 'KamiCut Anime Generator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KamiCut · Anime Loop Generator',
    description:
      'Compose stylized anime video loops with parallax motion and WebM export.',
    images: ['/opengraph.png'],
  },
  metadataBase: new URL('https://agentic-3238d9a3.vercel.app'),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
