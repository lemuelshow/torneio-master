"use client";

import { useState, type FormEvent } from "react";
import { LogIn } from "lucide-react";
import { Escudo, FaixaBandeira, NomeDaMarca } from "@/components/Marca";

/** Só aceita voltar para um caminho interno do sistema. */
const destinoSeguro = (de: string | null) =>
  de && de.startsWith("/") && !de.startsWith("//") ? de : "/";

export default function PaginaLogin() {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setEntrando(true);
    setErro("");
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      if (r.ok) {
        // recarrega de verdade: o servidor só entrega os dados com a sessão
        window.location.href = destinoSeguro(new URLSearchParams(window.location.search).get("de"));
        return;
      }
      const json = (await r.json().catch(() => ({}))) as { erro?: string };
      setErro(json.erro ?? "Não foi possível entrar.");
    } catch {
      setErro("Sem conexão com o servidor. Tente de novo.");
    }
    setEntrando(false);
  };

  return (
    <div className="painel-testeira relative grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      <div className="relative z-10 w-full max-w-sm overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="painel-marinho flex flex-col items-center gap-4 px-6 pb-6 pt-8 text-center text-white">
          <Escudo tamanho={120} prioridade />
          <NomeDaMarca nome="Futevôlei Master Brasil" className="text-[26px]" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marinho-100">
            Gestão de torneios
          </p>
        </div>
        <FaixaBandeira className="h-1.5" />
        <form onSubmit={enviar} className="space-y-3 px-6 py-6">
          <label className="block">
            <span className="mb-1 block text-[12px] font-semibold text-ink-2">Senha de acesso</span>
            <input
              type="password"
              autoFocus
              autoComplete="current-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-[14px] text-ink outline-none focus:border-marinho-500 focus:ring-2 focus:ring-marinho-200"
            />
          </label>
          {erro && (
            <p className="rounded-lg bg-[color-mix(in_oklab,var(--color-erro)_8%,white)] px-3 py-2 text-[13px] text-[var(--color-erro)]">
              {erro}
            </p>
          )}
          <button
            type="submit"
            disabled={entrando || !senha}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-marinho-600 px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-marinho-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogIn className="size-4" />
            {entrando ? "Entrando…" : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
