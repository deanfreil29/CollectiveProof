import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import { CookieNotice } from "@/components/cookie-notice";
import { PwaRegister } from "@/components/pwa-register";
import { publicRobots, siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const dynamic = "force-dynamic";

const SITE_TITLE = "Collective Proof";
const SITE_DESCRIPTION = "Lower your numbers, one challenge at a time.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: SITE_TITLE,
    template: "%s · Collective Proof",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_TITLE,
  robots: publicRobots(),
  appleWebApp: {
    capable: true,
    title: SITE_TITLE,
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_TITLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#5c6756",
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
