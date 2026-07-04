import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FinTelligence AI | Multi-Agent Equity Research",
  description: "Next-generation equity research platform featuring LLM thesis generation, VectorBT backtesting, and MiroFish crowd simulation across US, India, and EU jurisdictions.",
  keywords: ["Equity Research", "AI Agent", "VectorBT", "Crowd Simulation", "SEC", "SEBI", "MiFID II", "Quantitative Analysis"],
  authors: [{ name: "FinTelligence Engineering" }],
  openGraph: {
    title: "FinTelligence AI | The Future of Equity Research",
    description: "LLM Research → Hypothesis Backtesting → Crowd Simulation → Regulatory Compliance.",
    type: "website",
    locale: "en_US",
    siteName: "FinTelligence AI",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.className} antialiased bg-background text-foreground`}>
        {children}
      </body>
    </html>
  );
}
