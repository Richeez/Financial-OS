import { ServiceWorkerRegistration } from "@/components/pwa/ServiceWorkerRegistration";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Financial OS",
  description: "Your personal finance management dashboard",
};

export const viewport: Viewport = {
  themeColor: "#6424a7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
