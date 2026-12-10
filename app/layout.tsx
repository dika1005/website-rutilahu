import type { Metadata } from "next";
import { Manrope, Newsreader } from "next/font/google";
import { Providers } from "@/components/layout/providers";
import "./globals.css";

const sans = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const serif = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Bedah Rumah | Kabupaten Kuningan", template: "%s | Bedah Rumah Kuningan" },
  description: "Informasi program dan pemeringkatan prioritas bedah rumah Disperkimtan Kabupaten Kuningan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${sans.variable} ${serif.variable} h-full`}
    >
      <body className="min-h-full"><Providers>{children}</Providers></body>
    </html>
  );
}
