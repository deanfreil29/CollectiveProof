import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";

import { CookieNotice } from "@/components/cookie-notice";
import { PwaRegister } from "@/components/pwa-register";
import { webAnalyticsToken } from "@/lib/analytics/token";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  const cfBeaconToken = webAnalyticsToken();

  return (
    <html lang="en" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col bg-canvas font-sans text-ink antialiased">
        <Script id="cp-text-size" strategy="beforeInteractive">
          {`(function(){try{var s=localStorage.getItem("cp-text-size");if(s==="small"||s==="medium"||s==="large")document.documentElement.setAttribute("data-text-size",s);}catch(e){}})();`}
        </Script>
        {cfBeaconToken ? (
          <>
            <Script id="cp-cf-token" strategy="beforeInteractive">
              {`window.__CP_CF_BEACON=${JSON.stringify(cfBeaconToken)};`}
            </Script>
            <Script id="cp-web-analytics" src="/cp-web-analytics.js" strategy="beforeInteractive" />
          </>
        ) : null}
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <CookieNotice />
        <PwaRegister />
      </body>
    </html>
  );
}
