import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppProvider } from "@/hooks/use-app-context";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TravelOps — Enterprise Travel Agency CRM & Operations",
  description:
    "Multi-tenant CRM and visa operations platform for travel agencies. Manage clients, visa applications, secure documents, and team tasks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-background font-sans text-foreground">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
