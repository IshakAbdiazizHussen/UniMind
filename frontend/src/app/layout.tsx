import type { Metadata } from "next";
import { QueryProvider } from "@/components/query-provider";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter',
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: '--font-outfit',
});

export const metadata: Metadata = {
  title: "UniMind | Grounded AI for the Modern Classroom",
  description: "UniMind transforms lecture PDFs and slides into verified summaries, quizzes, and interactive AI study tools designed for clarity, revision, and academic integrity.",
  keywords: ["AI Study Platform", "Academic AI", "Study Tools", "Lecture Summaries", "Interactive Mind Maps", "Grounded AI", "Education Technology", "EdTech"],
  authors: [{ name: "UniMind Team" }],
  viewport: "width=device-width, initial-scale=1",
  icons: {
    icon: "/icon.png",
  },
  openGraph: {
    title: "UniMind | Grounded AI for the Modern Classroom",
    description: "Institutional-grade AI study companion that anchors every answer to verified course materials.",
    type: "website",
    locale: "en_US",
    siteName: "UniMind",
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} scroll-smooth`}>
      <body className={`${inter.className} antialiased`}>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
