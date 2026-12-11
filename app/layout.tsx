import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import { CookieNotice } from "@/components/cookie-notice";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Collective Proof",
    template: "%s · Collective Proof",
  },
  description: "Lower your numbers, one challenge at a time.",
  applicationName: "Collective Proof",
  robots:
    process.env.NEXT_PUBLIC_APP_ENV === "live"
      ? { index: true, follow: true }
      : { index: false, follow: false },
  appleWebApp: {
    capable: true,
    title: "Collective Proof",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false, email: false, address: false },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#5B21B6",
};

function EnvBanner() {
  const env = process.env.NEXT_PUBLIC_APP_ENV;

  if (env === "live") {
    return null;
  }

  return (
    <p className="bg-amber-pale px-4 py-2 text-center text-ink">
      {env === "testing"
        ? "Testing project"
        : "Set NEXT_PUBLIC_APP_ENV to testing or live in .env.local."}
    </p>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="flex min-h-dvh flex-col bg-canvas font-sans text-ink antialiased">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <EnvBanner />
        {children}
        <CookieNotice />
        <PwaRegister />
      </body>
    </html>
  );
}
