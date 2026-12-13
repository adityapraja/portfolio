import type { Metadata } from "next";
import { Space_Mono } from "next/font/google";
import "./globals.css";

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Aditya Prajapati — Full-Stack Developer & DevOps",
  description:
    "Full-Stack Developer & DevOps portfolio — React, Next.js, Node.js, PostgreSQL, and Docker.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0A0A0C] text-white font-sans selection:bg-[#FF5A36]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
