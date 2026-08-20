import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://howyouwantyourtech.com";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "How You Want It | PC & Mobile Device Repair",
  description: "Straightforward PC and mobile device repair, upgrades, and custom builds—done how you want it.",
  openGraph: {
    title: "How You Want It | PC & Mobile Device Repair",
    description: "Straight answers, careful repairs, and custom builds made around how you use your tech.",
    type: "website",
    url: siteUrl,
    siteName: "How You Want It",
    images: [{ url: "/og.png", width: 1732, height: 908, alt: "How You Want It — PC and mobile device repair and customs" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "How You Want It | PC & Mobile Device Repair",
    description: "Straight answers, careful repairs, and custom builds made around how you use your tech.",
    images: ["/og.png"],
  },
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
