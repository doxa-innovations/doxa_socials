import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ToastProvider } from "@/components/toast-provider";
import { DoxaWatchClient } from "./doxa-watch";

const geist = localFont({
  src: "../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--geist",
});

export const metadata: Metadata = {
  title: { default: "Doxa Socials | One QR code for all your links", template: "%s | Doxa Socials" },
  description:
    "Share your social profiles, contact details and more with one link or QR code. Update your page anytime and see which links people open.",
  icons: { icon: "/logo.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#141414" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <DoxaWatchClient />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
