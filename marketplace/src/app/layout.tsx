import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} – Second Hand kaufen & verkaufen`, template: `%s | ${SITE_NAME}` },
  description: "Kaufe und verkaufe Second-Hand-Mode und mehr – mit Käuferschutz.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
