import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { KioskGate } from "@/components/kiosk/kiosk-gate";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MESH - Enterprise Manufacturing & Operations | Jayon Surgical",
  description: "Enterprise MES, Quality Management, Machine Fleet & Compliance System",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <KioskGate>{children}</KioskGate>
      </body>
    </html>
  );
}
