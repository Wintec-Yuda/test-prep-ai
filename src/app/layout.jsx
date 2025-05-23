import { Inter } from 'next/font/google';
import './globals.css';
import Footer from '@/components/Footer';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata = {
  title: 'TestPrepAI - Latihan TOEFL ITP Murah',
  description: 'Latihan TOEFL ITP berbasis AI, hanya Rp2.000/hari, dengan analisis kelemahan dan materi personal.',
  keywords: 'TOEFL ITP, latihan TOEFL, belajar bahasa Inggris, AI edukasi, TestPrepAI',
  openGraph: {
    title: 'TestPrepAI - Latihan TOEFL ITP Murah',
    description: 'Tingkatkan skor TOEFL ITP Anda dengan AI canggih hanya Rp2.000/hari.',
    url: 'https://testprepai.com',
    siteName: 'TestPrepAI',
    images: [
      {
        url: 'https://testprepai.com/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Student studying with TestPrepAI',
      },
    ],
    locale: 'id_ID',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TestPrepAI - Latihan TOEFL ITP Murah',
    description: 'Latihan TOEFL ITP berbasis AI, Rp2.000/hari.',
    images: ['https://testprepai.com/images/og-image.jpg'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className={`${inter.className} bg-gray-50 text-gray-900 antialiased`}>
        <main className="min-h-[calc(100vh-20rem)] flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}