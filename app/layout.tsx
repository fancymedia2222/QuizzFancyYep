import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quizz Fancy",
  description: "copỷight by Fancymedia",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-theme="quizz">
      <body className="min-h-screen bg-mesh text-base-content">{children}</body>
    </html>
  );
}
