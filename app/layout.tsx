import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Next-Path | Better Connections, Brighter Future",
  description: "Find trusted service providers, plan projects, and connect across borders with Next-Path."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
