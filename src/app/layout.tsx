import { AndroidBackButton } from "@/components/AndroidBackButton";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Noto_Sans_JP, Noto_Serif_JP } from "next/font/google";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";
import "./globals.css";
import { OUTFIT_BOOT_SCRIPT } from "@/lib/wardrobe";
import { THEME_BOOT_SCRIPT, THEME_COOKIE } from "@/lib/theme";
import { cookies } from "next/headers";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const notoJP = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-noto-jp",
  display: "swap",
  weight: ["400", "500", "700"],
});

const notoSerifJP = Noto_Serif_JP({
  subsets: ["latin"],
  variable: "--font-noto-serif-jp",
  display: "swap",
  weight: ["500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#0f3d2e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Nihongo Diary — Write Japanese every day",
  description:
    "Build a daily Japanese writing habit with instant AI corrections, saved diary history, calendar tracking, and learning support from Obie.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Nihongo Diary",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Dark screen from the cookie, rendered on the server so it survives React
  // re-creating <html> (lib/theme.ts).
  const theme = (await cookies()).get(THEME_COOKIE)?.value === "dark" ? "dark" : undefined;
  return (
    // suppressHydrationWarning: OUTFIT_BOOT_SCRIPT sets data-outfit on <html>
    // before React hydrates (Obie's wardrobe, lib/wardrobe.ts), and
    // THEME_BOOT_SCRIPT sets data-theme (lib/theme.ts).
    <html lang="en" data-theme={theme} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: OUTFIT_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body
        className={`${jakarta.variable} ${notoJP.variable} ${notoSerifJP.variable} antialiased`}
      >
        {children}
        <ServiceWorkerRegistration />
        <AndroidBackButton />
      </body>
    </html>
  );
}
