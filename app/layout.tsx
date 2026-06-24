import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NutriLog",
  description: "Track your daily calories and macros",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="text-white antialiased">{children}</body>
    </html>
  );
}
