import type { Metadata, Viewport } from "next";

import "./globals.css";
import { SpookySky } from "@/components/decor/SpookySky";

export const metadata: Metadata = {
  title: "BooRoute — AI Trick-or-Treat Route Planner",
  description:
    "Plan a safer, smarter Halloween candy run: AI-ordered doors, a 0–100 safety score, candy forecasts and a live crowd radar. Built with Kiro for Kiroween 2026.",
  applicationName: "BooRoute",
  keywords: [
    "Halloween",
    "trick-or-treat",
    "route planner",
    "safety",
    "candy",
    "Kiroween",
  ],
  authors: [{ name: "BooRoute" }],
  openGraph: {
    title: "BooRoute — the Halloween route planner",
    description:
      "AI routes, safety scores, candy forecasts and crowd radar for trick-or-treat night.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#07050e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <SpookySky />
        {children}
      </body>
    </html>
  );
}