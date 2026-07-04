import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import AppShell from "./AppShell";

export const metadata: Metadata = {
  title: "Refugio Primitivo",
  description: "Portal principal de Refugio Primitivo.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <AppShell>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
