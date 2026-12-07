import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { BagProvider } from "@/contexts/BagContext";

import "./globals.css";
import { BagDrawer } from "@/components/BagDrawer/BagDrawer";

export const metadata: Metadata = {
  title: "Serena | Moda Feminina",
  description: "Porque vestir-se bem é sentir-se bem.",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#EFF5EF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">
        <BagProvider>
          {children}
          <BagDrawer />
        </BagProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
