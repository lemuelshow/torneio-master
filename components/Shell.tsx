"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  Download, FileSpreadsheet, LogOut, RefreshCw, Settings, Trophy, Users, Wallet,
  Wifi, WifiOff,
} from "lucide-react";
import { useDados } from "@/lib/cliente";
import { Alerta, cx } from "@/components/ui";
import { Escudo, FaixaBandeira, NomeDaMarca } from "@/components/Marca";

const NAV = [
  { href: "/", rotulo: "Torneios", icone: Trophy, grupo: "Competições" },
  { href: "/financeiro", rotulo: "Financeiro", icone: Wallet, grupo: "Competições" },
  { href: "/atletas", rotulo: "Base de atletas", icone: Users, grupo: "Cadastro" },
  { href: "/config", rotulo: "Configurações", icone: Settings, grupo: "Sistema" },
];

const GRUPOS = ["Competições", "Cadastro", "Sistema"];

export function Shell({ children, protegido }: { children: ReactNode; protegido?: boolean }) {
  const pathname = usePathname();
  const {
    erro, avisos, salvando, estado, planilha, limparMensagens,
    offline, alternarOffline, sincronizando, mensagemSincronizacao, sincronizar,
  } = useDados();

  const ativo = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-plane">
      {/* ------------------------------------------------------- testeira */}
      <header className="painel-testeira nao-imprime relative overflow-hidden text-white">
        <div className="relative z-10 flex items-center gap-4 px-4 py-3 sm:gap-6 sm:px-6 lg:py-4">
          <Link href="/" className="flex min-w-0 items-center gap-4 sm:gap-5" title="Início">
            <Escudo tamanho={64} prioridade className="sm:hidden" />
            <Escudo tamanho={104} prioridade className="hidden sm:block" />
            <span className="min-w-0">
              <NomeDaMarca
                nome={estado.config.organizacao || "Futevôlei Master Brasil"}
                className="block text-[22px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:text-[34px] lg:text-[42px]"
              />
              <span className="mt-1.5 hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-marinho-100 sm:flex">
                <span className="h-px w-6 bg-ouro-500" />
                Gestão de torneios
              </span>
            </span>
          </Link>

          <div className="ml-auto flex shrink-0 flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={alternarOffline}
                disabled={salvando || sincronizando}
                title={
                  offline
                    ? "Modo offline: os dados ficam só no arquivo Excel local (não sincroniza com o Google)."
                    : "Modo online: lê e grava direto na planilha do Google — compartilhada entre PCs."
                }
                className={cx(
                  "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                  offline
                    ? "border-ouro-500 bg-ouro-500 text-marinho-900"
                    : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                )}
              >
                {offline ? <WifiOff className="size-3.5" /> : <Wifi className="size-3.5" />}
                <span className="hidden sm:inline">Utilizar offline</span>
              </button>
              <button
                type="button"
                onClick={sincronizar}
                disabled={sincronizando || salvando}
                title={
                  offline
                    ? "Reler o arquivo Excel local"
                    : "Buscar os dados mais recentes da planilha do Google (o que outro PC gravou, por exemplo)"
                }
                className="flex items-center gap-1.5 rounded-full border border-white bg-white px-3 py-1.5 text-[12px] font-semibold text-marinho-800 transition-colors hover:bg-marinho-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw className={cx("size-3.5", sincronizando && "animate-spin")} />
                <span className="hidden sm:inline">
                  {sincronizando ? "Sincronizando…" : "Sincronizar"}
                </span>
              </button>
              {protegido && (
                <button
                  type="button"
                  title="Sair do sistema"
                  onClick={async () => {
                    await fetch("/api/login", { method: "DELETE" }).catch(() => {});
                    // recarga completa de propósito: o layout do servidor deixa de entregar os dados
                    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                    window.location.href = "/login";
                  }}
                  className="flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <LogOut className="size-3.5" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              )}
            </div>
            <p className="hidden text-[11px] text-marinho-200 md:block">
              {salvando ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-ouro-300">
                  <span className="size-1.5 animate-pulse rounded-full bg-ouro-500" />
                  gravando na planilha…
                </span>
              ) : mensagemSincronizacao ? (
                <span className="font-semibold text-verde-100">{mensagemSincronizacao}</span>
              ) : offline ? (
                "Banco de dados no arquivo Excel local"
              ) : (
                "Banco de dados na planilha do Google"
              )}
            </p>
          </div>
        </div>
        <FaixaBandeira className="h-1.5" />
      </header>

      <div className="lg:flex">
        {/* ---------------------------------------------- painel lateral */}
        <aside className="painel-marinho nao-imprime sticky top-0 hidden h-screen w-64 shrink-0 flex-col text-white lg:flex">
          <nav className="space-y-4 overflow-y-auto px-3 py-5">
            {GRUPOS.map((grupo) => {
              const itens = NAV.filter((i) => i.grupo === grupo);
              if (!itens.length) return null;
              return (
                <div key={grupo}>
                  <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-marinho-300/80">
                    {grupo}
                  </p>
                  <div className="space-y-0.5">
                    {itens.map((item) => {
                      const Icone = item.icone;
                      const on = ativo(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={cx(
                            "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                            on
                              ? "bg-white/12 text-white shadow-[inset_2px_0_0_0_var(--color-ouro-500)]"
                              : "text-marinho-100/85 hover:bg-white/8 hover:text-white"
                          )}
                        >
                          <Icone
                            className={cx("size-4", on ? "text-ouro-500" : "text-marinho-200")}
                          />
                          {item.rotulo}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-3">
            <a
              href="/api/planilha"
              className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-white/16"
            >
              <Download className="size-4 text-ouro-500" />
              Baixar planilha
            </a>
            <p
              className="mt-2 flex items-center gap-1.5 text-[10px] text-marinho-200/70"
              title={offline ? planilha : "Planilha do Google (modo online)"}
            >
              <FileSpreadsheet className="size-3 shrink-0" />
              <span className="truncate">
                {offline
                  ? planilha
                    ? planilha.replace(/^.*[\\/]/, "")
                    : "torneio.xlsx"
                  : "Planilha do Google"}
              </span>
            </p>
          </div>
        </aside>

        {/* --------------------------------------------------- conteúdo */}
        <div className="min-w-0 flex-1">
          <nav className="nao-imprime border-b border-line bg-surface px-4 py-2 lg:hidden">
            <div className="scroll-x flex gap-1.5 overflow-x-auto">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cx(
                    "shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-medium",
                    ativo(item.href)
                      ? "border-marinho-600 bg-marinho-600 text-white"
                      : "border-line text-ink-2"
                  )}
                >
                  {item.rotulo}
                </Link>
              ))}
            </div>
          </nav>

          <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
            {erro && (
              <div className="nao-imprime surge mb-4">
                <Alerta tom="erro">
                  <div className="flex items-start justify-between gap-3">
                    <span>{erro}</span>
                    <button
                      onClick={limparMensagens}
                      className="shrink-0 text-[12px] underline"
                    >
                      fechar
                    </button>
                  </div>
                </Alerta>
              </div>
            )}

            {avisos.length > 0 && (
              <div className="nao-imprime surge mb-4">
                <Alerta tom="alerta">
                  <div className="flex items-start justify-between gap-3">
                    <ul className="list-disc space-y-0.5 pl-4">
                      {avisos.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                    <button
                      onClick={limparMensagens}
                      className="shrink-0 text-[12px] underline"
                    >
                      fechar
                    </button>
                  </div>
                </Alerta>
              </div>
            )}

            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
