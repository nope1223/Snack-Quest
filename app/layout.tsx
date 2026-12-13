import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snack Quest — Pick a snack",
  description:
    "Browse savory bites, sweet treats, and drinks, filter by category, or tap Surprise me to let fate choose your next snack.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
