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
  title: "Voyanta — AI Travel Planner",
  description:
    "Describe your dream trip in plain language. Voyanta's AI travel planner asks the right questions and builds a personalized, day-by-day itinerary in minutes.",
  keywords: ["travel planner", "AI travel", "itinerary", "trip planning", "travel agent"],
  openGraph: {
    title: "Voyanta — AI Travel Planner",
    description: "Your AI travel concierge. Tell us your dream trip — we'll build it, beautifully.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased overflow-x-hidden`}
      >
        {children}
      </body>
    </html>
  );
}
