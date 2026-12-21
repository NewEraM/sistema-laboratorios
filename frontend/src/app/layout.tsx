import { LabControlProvider } from "./context/LabControlContext";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import AppShell from "./components/AppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "LabControl | Gestão de Documentos",
    template: "%s | LabControl",
  },
  description:
    "Plataforma de gestão, revisão, aprovação e controle de documentos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
<LabControlProvider>
  <AppShell>{children}</AppShell>
</LabControlProvider>
      </body>
    </html>
  );
}
