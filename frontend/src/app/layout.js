import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata = {
  title: "Smart Parking System",
  description: "Réservez votre place de parking intelligemment",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" style={{ fontFamily: "var(--font-inter), 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
