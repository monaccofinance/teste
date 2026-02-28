import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Monacco | Gestão de Rotinas Financeiras",
  description: "Sistema interno de gerenciamento de tarefas da Monacco"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
