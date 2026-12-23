import { Geist } from "next/font/google";
import { Suspense } from "react";

import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "Gitbrand PC | Laptop & Komponen Komputer",
    template: "%s | Gitbrand PC",
  },
  description:
    "Temukan laptop, kartu grafis dan komponen komputer untuk kebutuhan gaming dan produktivitas.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body
        className={`${geist.variable} flex min-h-screen flex-col antialiased`}
      >
        <AuthProvider>
          <CartProvider>
            <Suspense
              fallback={
                <div className="h-20 bg-white" />
              }
            >
              <Navbar />
            </Suspense>

            <div className="flex-1">
              {children}
            </div>

            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}