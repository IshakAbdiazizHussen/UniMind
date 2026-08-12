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

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "UniMind | Trusted AI Learning for Modern Education",
  description: "UniMind transforms lecture PDFs and slides into verified summaries, quizzes, and interactive AI study tools designed for clarity, revision, and academic integrity.",
  keywords: ["AI Study Platform", "Academic AI", "Study Tools", "Lecture Summaries", "Interactive Mind Maps", "Grounded AI", "Education Technology", "EdTech"],
  authors: [{ name: "Abdulsalam Hassan Shiikhow" }],
  icons: {
    icon: "/icon.png",
  },
  openGraph: {
    title: "UniMind | Trusted AI Learning for Modern Education",
    description: "Transforming static academic content into trusted AI-powered learning workspaces.",
    images: ["/og-image.png"],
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
