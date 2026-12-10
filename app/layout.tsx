import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"

import "./globals.css"
import { cn } from "@/lib/utils"
import { DESCRIPTION, SITE_NAME, SITE_URL, TITLE } from "@/lib/site"
import favicon from "@/lib/img/logo/favicon.svg"
import appleIcon from "@/lib/img/logo/app-icon-180.png"
import ogImage from "@/lib/img/logo/og-image.png"

// Una sola familia (variable): un único archivo de fuente, precargado y autoalojado.
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: favicon.src, type: "image/svg+xml" }],
    apple: [{ url: appleIcon.src, sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "es_ES",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: ogImage.src, width: ogImage.width, height: ogImage.height, alt: "Logo de Haul" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

export const viewport: Viewport = {
  themeColor: "#e9e9e6",
  // El diseño es solo claro: el navegador no debe invertir colores ni controles.
  colorScheme: "light",
}

// Sin proveedor de temas: el diseño no tiene modo oscuro (y así se ahorra JS).
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={cn("antialiased", "font-sans", inter.variable)}>
      <body>{children}</body>
    </html>
  )
}
