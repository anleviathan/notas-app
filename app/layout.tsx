import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { RegistroSW } from "@/components/RegistroSW";
import "./globals.css";
import { Suspense } from "react";
import { NavUsuario } from "@/components/NavUsuario";
export const metadata: Metadata = {
  title: "Notas App",
  description: "Aplicación CRUD de notas con Next.js y PostgreSQL",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <header className="border-b p-4">
          <nav className="flex gap-4">
            
            <Link href="/" className="hover:underline">
              Inicio
            </Link>
            <Link href="/about" className="hover:underline">
              Acerca de
            </Link>
            <Link href="/notas" className="hover:underline">
              Notas
            </Link>
            <Suspense fallback={null}>
          <NavUsuario />
          </Suspense>
          </nav>
        </header>
        {children}
        <RegistroSW />
      </body>
    </html>
  );
}