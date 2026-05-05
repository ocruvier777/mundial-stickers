import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import { Toaster } from "sonner";

const poppins = Poppins({ 
  subsets: ["latin"],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: "Estampas Mundial 2026",
  description: "Intercambia tus repetidas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${poppins.variable} font-sans bg-wc-dark text-white antialiased min-h-screen flex flex-col`}>
        <Header />
        <main className="flex-1 w-full max-w-md mx-auto p-4 flex flex-col pb-24">
          {children}
        </main>
        <Toaster position="bottom-center" richColors theme="dark" />
      </body>
    </html>
  );
}
