import type { Metadata } from "next";
import { Inter } from "next/font/google";

import Header from "../components/header/header";
import Footer from "../components/footer/footer";

import "./globals.css";

// Inter font
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

// Website metadata
export const metadata: Metadata = {
  title: "Vendor Performance Evaluation",
  description: "PROLINTAS Vendor Management System",
};

// Root layout
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="vms-layout">
        <Header />

        <div className="vms-page-content">
          {children}
        </div>

        <Footer />
      </body>
    </html>
  );
}