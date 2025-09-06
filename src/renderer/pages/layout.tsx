import type { Metadata } from 'next';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { Inter } from 'next/font/google';
import ClientLayout from '@/components/layout/ClientLayout';
import { Toaster } from 'react-hot-toast';
import '../globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Astro Design - AI Powered Creativity',
  description:
    'Explore AI-driven design workflows for logo generation, style transfer, UI mockups, and more.',
  generator: 'v0.dev',
  icons: {
    icon: '/logo.svg',
    apple: '/logo.svg',
  },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // 验证传入的语言是否有效
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale}>
      <head>
        {/* <meta httpEquiv="Content-Security-Policy" content="upgrade-insecure-requests" /> */}
      </head>
      <body className={inter.className}>
        <NextIntlClientProvider>
          <ClientLayout>{children}</ClientLayout>
          <Toaster />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
