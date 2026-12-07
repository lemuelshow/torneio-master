"use client";

import {
  createContext, useCallback, useContext, useMemo, useRef, useState,
  type ReactNode,
} from "react";
import type { Estado, LinhaClassificacao, ParticipanteCalculado } from "./tipos";
import { categoriasAtivas, classificar, participantesDo } from "./regras";

interface Resposta {
  estado: Estado;
  categorias?: string[];
  planilha?: string;
  avisos?: string[];
  erro?: string;
}

interface Ctx {
  salvando: boolean;
  erro: string;
  avisos: string[];
  estado: Estado;
  categorias: string[];
  planilha: string;
  nomeDe: (atletaId: string) => string;
  participantesDe: (campeonatoId: string) => ParticipanteCalculado[];
  classificacaoDe: (campeonatoId: string) => LinhaClassificacao[];
  recarregar: () => Promise<boolean>;
  executar: (acao: string, dados?: Record<string, unknown>) => Promise<boolean>;
  limparMensagens: () => void;
  sincronizando: boolean;
  mensagemSincronizacao: string;
  sincronizar: () => Promise<void>;
}

const Contexto = createContext<Ctx | null>(null);

/**
 * Lê a resposta da API sem quebrar: uma resposta que não é JSON (página de erro do servidor, proxy) vira uma
 * mensagem clara em vez de "não foi possível falar com o servidor".
 */
async function lerResposta<T>(r: Response): Promise<T & { erro?: string }> {
  try {
    return (await r.json()) as T & { erro?: string };
  } catch {
    return { erro: `O servidor respondeu com erro (HTTP ${r.status}). Tente de novo.` } as T & {
      erro?: string;
    };
  }
}

/**
 * O estado inicial vem do servidor: o layout lê o arquivo Excel local e
 * passa por props. Sem fetch
 * no primeiro render e sem divergir na hidratação.
 */
export function ProvedorDados({
  inicial,
  children,
}: {
  inicial: Resposta;
  children: ReactNode;
}) {
  const [dados, setDados] = useState<Resposta>(inicial);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(inicial.erro ?? "");
  const [avisos, setAvisos] = useState<string[]>([]);
  const [sincronizando, setSincronizando] = useState(false);
  const [mensagemSincronizacao, setMensagemSincronizacao] = useState("");

  // cada gravação avança a versão; uma leitura que começou antes dela e
  // chegou depois traria dados velhos de volta para a tela — é descartada
  const versao = useRef(0);
  const ocupado = useRef(false);

  const recarregar = useCallback(async (): Promise<boolean> => {
    const versaoNoInicio = versao.current;
    try {
      const r = await fetch("/api/estado", { cache: "no-store" });
      const json = await lerResposta<Resposta>(r);
      if (!r.ok) {
        setErro(json.erro ?? "Falha ao ler os dados.");
        return false;
      }
      if (versao.current !== versaoNoInicio) return true;
      setDados(json);
      setErro("");
      return true;
    } catch {
      setErro("Não foi possível falar com o servidor local.");
      return false;
    }
  }, []);

  const executar = useCallback(
    async (acao: string, extra: Record<string, unknown> = {}) => {
      // clique duplo (ou duas ações ao mesmo tempo) não manda a segunda
      if (ocupado.current) return false;
      ocupado.current = true;
      setSalvando(true);
      setErro("");
      setAvisos([]);
      try {
        const r = await fetch("/api/acao", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ acao, ...extra }),
        });
        const json = await lerResposta<Resposta & { ok?: boolean }>(r);
        if (!r.ok || !json.ok) {
          setErro(json.erro ?? "A operação falhou.");
          return false;
        }
        versao.current += 1;
        setDados((anterior) => ({ ...anterior, estado: json.estado }));
        setAvisos(json.avisos ?? []);
        return true;
      } catch {
        setErro("Não foi possível falar com o servidor local.");
        return false;
      } finally {
        ocupado.current = false;
        setSalvando(false);
      }
    },
    []
  );

  /** Relê o arquivo Excel — útil depois de editar a planilha à mão. */
  const sincronizar = useCallback(async () => {
    setSincronizando(true);
    setErro("");
    setAvisos([]);
    setMensagemSincronizacao("");
    const ok = await recarregar();
    if (ok) setMensagemSincronizacao("Dados atualizados.");
    setSincronizando(false);
  }, [recarregar]);

  const estado = dados.estado;

  const nomes = useMemo(
    () => new Map(estado.atletas.map((a) => [a.id, a.nome])),
    [estado.atletas]
  );

  const valor: Ctx = {
    salvando,
    erro,
    avisos,
    estado,
    categorias: categoriasAtivas(estado.config),
    planilha: dados.planilha ?? "",
    nomeDe: (id) => nomes.get(id) ?? id,
    participantesDe: (campeonatoId) => participantesDo(estado, campeonatoId),
    classificacaoDe: (campeonatoId) => classificar(estado, campeonatoId),
    recarregar,
    executar,
    limparMensagens: () => {
      setErro("");
      setAvisos([]);
      setMensagemSincronizacao("");
    },
    sincronizando,
    mensagemSincronizacao,
    sincronizar,
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDados() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useDados precisa estar dentro de <ProvedorDados>");
  return ctx;
}

/* ------------------------------------------------------------ formatação */

export const dataBr = (iso: string) => {
  if (!iso) return "—";
  const [a, m, d] = iso.split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
};

export const dinheiro = (v: number) =>
  (Number.isFinite(v) ? v : 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

export const ROTULO_LADO: Record<string, string> = {
  D: "Direito",
  E: "Esquerdo",
  Ambos: "Ambos",
};
