import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/store/StoreProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AmberDocs — Collaborative Rich-Text Editor",
  description: "Lightweight Google Docs clone built with Next.js, Redux, and Django REST Framework.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen antialiased`}>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}