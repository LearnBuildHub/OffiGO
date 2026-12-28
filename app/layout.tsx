import type { Metadata, Viewport } from "next";

import "./globals.css";

export const metadata: Metadata = {

  title: "OffiGO | Same Office. Same Route. Better Together.",

  description:

    "OffiGO connects corporate employees for smarter, affordable and convenient office commutes.",

  applicationName: "OffiGO",

  manifest: "/manifest.json",

  appleWebApp: {

    capable: true,

    title: "OffiGO",

    statusBarStyle: "black-translucent"

  },

  icons: {

    icon: [

      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },

      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }

    ],

    apple: "/icons/icon-192.png"

  }

};

export const viewport: Viewport = {

  themeColor: "#0F172A",

  width: "device-width",

  initialScale: 1

};

export default function RootLayout({

  children

}: Readonly<{ children: React.ReactNode }>) {

  return (
<html lang="en">
<body>{children}</body>
</html>

  );

}
 
