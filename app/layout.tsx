import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"

import "./globals.css"
import { cn } from "@/lib/utils"
import { KEYWORDS, SITE_URL } from "@/lib/site"
import favicon from "@/lib/img/logo/favicon.svg"
import appleIcon from "@/lib/img/logo/app-icon-180.png"
import ogImage from "@/lib/img/logo/og-image.png"

// Una sola familia (variable): un único archivo de fuente, precargado y autoalojado.
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Haul — diez objetos cada semana",
  description:
    "Haul es una edición semanal con una selección de diez objetos. Descubre la edición de esta semana.",
  keywords: KEYWORDS,
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: favicon.src, type: "image/svg+xml" }],
    apple: [{ url: appleIcon.src, sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    siteName: "Haul",
    locale: "es_ES",
    url: "/",
    title: "Haul — diez objetos cada semana",
    description: "Una edición semanal con una selección de diez objetos.",
    images: [{ url: ogImage.src, width: ogImage.width, height: ogImage.height, alt: "Haul" }],
  },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = {
  themeColor: "#e9e9e6",
  colorScheme: "light",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // Sin proveedor de temas (next-themes): el diseño solo tiene modo claro y así
    // no se carga su JavaScript en cada visita.
    <html lang="es" className={cn("antialiased", "font-sans", inter.variable)}>
      <body>{children}</body>
    </html>
  )
}
