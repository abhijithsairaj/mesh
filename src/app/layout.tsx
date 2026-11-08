import type { Metadata } from "next";
import "./globals.css";
import { KioskGate } from "@/components/kiosk/kiosk-gate";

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
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <KioskGate>{children}</KioskGate>
      </body>
    </html>
  );
}
