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

const SITE_NAME = "Earnings Reaction Engine";
const SITE_DESCRIPTION =
  "Historical earnings event analytics: explore how stocks have reacted to EPS surprises, revenue beats, and guidance changes. Research tool only — not investment advice.";

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} | Historical Earnings Analytics`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "earnings analytics",
    "EPS surprise",
    "revenue surprise",
    "earnings reaction",
    "backtesting",
    "event study",
    "stock returns",
  ],
  openGraph: {
    title: `${SITE_NAME} | Historical Earnings Analytics`,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Historical Earnings Analytics`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-page">{children}</body>
    </html>
  );
}
