import type { Metadata } from "next";
import { Toaster } from 'sonner';
import "./globals.css";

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
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          <I18nProvider>
            <AppLayout>
              {children}
            </AppLayout>
            <Toaster duration={8000} />
          </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
