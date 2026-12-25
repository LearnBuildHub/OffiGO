import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "OffiGO | Same Office. Same Route. Better Together.",
  description: "OffiGO connects corporate employees for smarter, affordable and convenient office commutes."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
