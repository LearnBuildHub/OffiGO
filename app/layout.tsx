import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "OffiGO — Your Daily Corporate Commute Network",
  description: "Share your office commute. Save fuel, time and make the daily journey better together."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}