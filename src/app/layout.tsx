import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  style: ["normal", "italic"],
});

const dmSerifDisplay = DM_Serif_Display({
  variable: "--font-dm-serif-display",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Serene — Mental Health Companion",
  description: "An AI wellbeing companion designed to listen, guide, and support you through whatever you're facing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${dmSerifDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-screen bg-[#f5f3ef] text-text font-sans antialiased flex items-start justify-center p-0 md:py-8">
        <div className="w-full max-w-[1000px] min-h-screen md:min-h-[85vh] bg-cream shadow-shadow-lg flex flex-col md:rounded-radius-lg overflow-hidden border border-border">
          {children}
        </div>
      </body>
    </html>
  );
}
