import type { Metadata, Viewport } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "As-Saaliyah — Daily Islamic activities",
  description:
    "Quran, Hadith, Hifz, Salah & Siam timing, and AI-guided Islamic learning. Bangla, English, Arabic.",
};

export const viewport: Viewport = {
  themeColor: "#0f5132",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // lang/dir start at the default locale; the screen updates `documentElement.dir`
  // once it reads the user's stored preference.
  return (
    <html lang="bn" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
