import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import siteConfig from "@/config/site.json";
import InteractionGuard from "./InteractionGuard";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata = {
  title: `${siteConfig.siteName} — Anime İzle`,
  description: siteConfig.siteDescription,
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className={inter.variable}>
      <body>
        <InteractionGuard />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
