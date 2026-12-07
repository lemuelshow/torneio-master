import type { Metadata } from "next";
import "./globals.css";
import { CAMINHO_PLANILHA, erroDeArmazenamento, lerEstado } from "@/lib/armazenamento";
import { configPadrao } from "@/lib/excel";
import { categoriasAtivas } from "@/lib/regras";
import { ProvedorDados } from "@/lib/cliente";
import { Shell } from "@/components/Shell";
import type { Estado } from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Futevôlei Master Brasil — gestão de torneios",
  description:
    "Torneios, atletas, sorteios, classificação, súmulas e chave final, com a planilha Excel como banco de dados.",
};

// o estado é lido a cada requisição — nada de dado congelado no build
export const dynamic = "force-dynamic";

const estadoVazio = (): Estado => ({
  config: configPadrao(),
  atletas: [],
  campeonatos: [],
  participantes: [],
  grupos: [],
  jogos: [],
  duplas: [],
  mataMata: [],
});

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  let estado: Estado;
  let erro = "";
  try {
    estado = await lerEstado();
  } catch (e) {
    erro = erroDeArmazenamento(e);
    estado = estadoVazio();
  }

  return (
    <html lang="pt-BR">
      <body className="antialiased">
        <ProvedorDados
          inicial={{
            estado,
            categorias: categoriasAtivas(estado.config),
            planilha: CAMINHO_PLANILHA,
            erro,
          }}
        >
          <Shell>{children}</Shell>
        </ProvedorDados>
      </body>
    </html>
  );
}
