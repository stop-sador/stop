import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "S.T.O.P. Restaurant Supply — Manifest",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#14171A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-stop text-white antialiased">{children}</body>
    </html>
  );
}
