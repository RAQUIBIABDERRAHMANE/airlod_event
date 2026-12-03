import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "L'Entrepreneuriat des Jeunes | Conférence OFPPT & Airlod",
  description:
    "Conférence événementielle sur l'entrepreneuriat des jeunes organisée à l'OFPPT avec Mohamed Mokhtari (Airlod / Digix.ma) et Imane Farid. Vendredi 4 Novembre à 09h00.",
  keywords: [
    "OFPPT",
    "Entrepreneuriat des Jeunes",
    "Mohamed Mokhtari",
    "Imane Farid",
    "Airlod",
    "Digix.ma",
    "Conférence Maroc",
    "Innovation",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#07111F] text-white">
        {children}
      </body>
    </html>
  );
}
