import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from 'sonner';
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
  title: "RightMagic LTC",
  description: "RightMagic Lead-to-Cash System",
};

import { I18nProvider } from "@/lib/i18n/I18nContext";
import { AuthProvider } from '@/contexts/AuthContext';
import AppLayout from "@/components/layout/AppLayout";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
<<<<<<< HEAD
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
=======
    <html lang="zh-CN" translate="no">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        translate="no"
>>>>>>> d4dc0b6 (111112)
      >
        <AuthProvider>
          <I18nProvider>
            <AppLayout>
              {children}
            </AppLayout>
            <Toaster />
          </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
