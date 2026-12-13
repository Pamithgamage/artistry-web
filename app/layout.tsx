import type { Metadata } from "next";
import { Frank_Ruhl_Libre, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const frankRuhl = Frank_Ruhl_Libre({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-serif",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Artystry - Your Idea, Uniquely Yours",
  description: "Avail the services of a creative designer with minimal effort.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${frankRuhl.variable} ${sans.variable}`}>
      <body className="font-sans antialiased selection:bg-teal-500/20">
        {children}
      </body>
    </html>
  );
}