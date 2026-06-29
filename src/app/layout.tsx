import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AICompanion from '@/components/AICompanion';

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900']
});

export const metadata: Metadata = {
  title: 'Travel Connect | AI-Powered Vacation Planner',
  description: 'Tell us your destination, budget, and travel style. We will instantly build your perfect vacation itinerary with flights, hotels, activities, and maps.',
  keywords: ['travel planner', 'ai travel agent', 'vacation maker', 'custom itinerary', 'hotel matching', 'flight selector'],
  authors: [{ name: 'Travel Connect Inc.' }]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} h-full antialiased dark`}>
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground transition-colors selection:bg-primary/30">
        <AuthProvider>
          <Navbar />
          <main className="flex-grow flex flex-col">
            {children}
          </main>
          <Footer />
          <AICompanion />
        </AuthProvider>
      </body>
    </html>
  );
}
