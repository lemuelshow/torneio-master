"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft, ArrowRight, CalendarDays, ChevronLeft, Flag, Layers, MapPin, Pencil,
  Save, Undo2, Users2, Wallet,
} from "lucide-react";
import { useDados, dataBr } from "@/lib/cliente";
import {
  etapaDuplasDe, formatoDo, indiceEtapa, podeAbrirEtapaDuplas, podeAvancar,
} from "@/lib/regras";
import { etapasDoFormato, type Campeonato, type Etapa, type Formato } from "@/lib/tipos";
import { FaixaBandeira } from "@/components/Marca";
import { Alerta, Botao, Campo, Card, Entrada, Selo, Titulo, Vazio } from "@/components/ui";
import { EtapaParticipantes } from "@/components/etapas/Participantes";
import { EtapaGrupos } from "@/components/etapas/Grupos";
import { EtapaClassificacao } from "@/components/etapas/Classificacao";
import { EtapaDuplas } from "@/components/etapas/Duplas";
import { EtapaFinal } from "@/components/etapas/Final";
import { EtapaInscricaoDuplas } from "@/components/etapas/InscricaoDuplas";
import { EtapaGruposDuplas } from "@/components/etapas/GruposDuplas";

const ACAO: Record<Formato, Record<Etapa, string>> = {
  sorteio: {
    participantes: "Próxima etapa · sortear a fase de grupos",
    grupos: "Processar e gerar Classificação",
    classificacao: "Ir para a segunda etapa (sorteio de duplas)",
    duplas: "Gerar a chave final",
    final: "Encerrar torneio",
    encerrado: "Torneio encerrado",
  },
  duplas_fechadas: {
    participantes: "Próxima etapa · sortear os grupos de duplas",
    grupos: "Processar e gerar Classificação",
    classificacao: "Gerar a chave final (cruzamento)",
    duplas: "Gerar a chave final",
    final: "Encerrar torneio",
    encerrado: "Torneio encerrado",
  },
};

type Fase = "torneio" | "duplas";

/** O que se perde ao voltar de cada etapa — mostrado antes de confirmar. */
const AVISO_AO_VOLTAR: Partial<Record<Etapa, string>> = {
  grupos:
    "Voltar para Participantes? Os grupos sorteados e todos os placares da fase de grupos serão apagados.",
  classificacao:
    "Voltar para a Fase de grupos? Os placares continuam; só o ajuste manual da classificação pode ser refeito.",
  duplas: "Voltar para a Classificação? As duplas do 2º sorteio serão desfeitas.",
  final: "Voltar da Chave final? A chave e todos os resultados do mata-mata serão apagados.",
  encerrado: "Reabrir a Chave final? Os resultados continuam como estão.",
};

export default function PaginaCampeonato() {
  const parametros = useParams<{ id: string }>();
  const id = String(parametros?.id ?? "");
  const { estado, executar, salvando } = useDados();

  // o link pode apontar para a própria etapa de duplas fechadas: a página é
  // sempre a do torneio principal, com a 2ª etapa aberta
  const doLink = estado.campeonatos.find((c) => c.id === id);
  const principal = doLink?.principalId
    ? (estado.campeonatos.find((c) => c.id === doLink.principalId) ?? doLink)
    : doLink;
  const etapaDuplas = principal ? etapaDuplasDe(estado, principal.id) : undefined;

  const [visaoFase, setVisaoFase] = useState<{ existe: boolean; fase: Fase }>(() => ({
    existe: Boolean(etapaDuplas),
    fase: etapaDuplas ? "duplas" : "torneio",
  }));
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState(() => ({
    nome: principal?.nome ?? "",
    data: principal?.data ?? "",
    local: principal?.local ?? "",
  }));

  // a etapa de duplas fechadas acabou de ser aberta (ou desfeita): a aba acompanha
  if (visaoFase.existe !== Boolean(etapaDuplas))
    setVisaoFase({
      existe: Boolean(etapaDuplas),
      fase: etapaDuplas ? "duplas" : "torneio",
    });

  if (!principal)
    return (
      <Vazio
        titulo="Torneio não encontrado"
        descricao="Ele pode ter sido excluído da planilha."
        acao={
          <Link href="/">
            <Botao variante="secundario">
              <ChevronLeft className="size-4" />
              Voltar para a lista
            </Botao>
          </Link>
        }
      />
    );

  const atual = visaoFase.fase === "duplas" && etapaDuplas ? etapaDuplas : principal;
  // o andamento do torneio inteiro é o da última etapa aberta
  const ultima = etapaDuplas ?? principal;
  const tituloDaEtapa = etapasDoFormato(formatoDo(ultima)).find(
    (e) => e.chave === ultima.etapa
  )?.titulo;
  const torneioEncerrado = ultima.etapa === "encerrado";

  const salvarDados = async () => {
    const ok = await executar("salvarCampeonato", {
      campeonato: { id: principal.id, ...form },
    });
    if (ok) setEditando(false);
  };

  return (
    <div className="space-y-5">
      {/* ------------------------------------------------------- cabeçalho */}
      <section className="painel-marinho overflow-hidden rounded-2xl text-white shadow-lg">
        <div className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-marinho-200 hover:text-white"
            >
              <ChevronLeft className="size-3" />
              Torneios
            </Link>
            <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight sm:text-2xl">
              {principal.nome}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-marinho-100">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-3.5 text-ouro-500" />
                {dataBr(principal.data)}
              </span>
              {principal.local && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5 text-ouro-500" />
                  {principal.local}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Flag className="size-3.5 text-ouro-500" />
                {etapaDuplas ? "Duplas fechadas · " : ""}
                {tituloDaEtapa}
              </span>
              <span className="inline-flex items-center gap-1">
                <Layers className="size-3.5 text-ouro-500" />
                {formatoDo(principal) === "duplas_fechadas"
                  ? "Duplas fechadas"
                  : etapaDuplas
                    ? "Sorteio + Duplas fechadas"
                    : "Sorteio"}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/financeiro/${principal.id}`}>
              <Botao variante="secundario" pequeno>
                <Wallet className="size-3.5" />
                Financeiro
              </Botao>
            </Link>
            {!torneioEncerrado && (
              <Botao
                variante="secundario"
                pequeno
                onClick={() => {
                  setForm({
                    nome: principal.nome,
                    data: principal.data,
                    local: principal.local,
                  });
                  setEditando((v) => !v);
                }}
              >
                <Pencil className="size-3.5" />
                {editando ? "Fechar" : "Editar"}
              </Botao>
            )}
          </div>
        </div>
        <FaixaBandeira />
      </section>

      {editando && (
        <Card className="surge">
          <Titulo dica="Mudar a data recalcula a idade — e a categoria — de todos os participantes.">
            Dados do torneio
          </Titulo>
          <div className="grid gap-3 sm:grid-cols-3">
            <Campo rotulo="Nome">
              <Entrada
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
              />
            </Campo>
            <Campo rotulo="Data da competição">
              <Entrada
                type="date"
                value={form.data}
                onChange={(e) => setForm({ ...form, data: e.target.value })}
              />
            </Campo>
            <Campo rotulo="Local">
              <Entrada
                value={form.local}
                onChange={(e) => setForm({ ...form, local: e.target.value })}
              />
            </Campo>
          </div>
          <div className="mt-3">
            <Botao onClick={salvarDados} disabled={salvando}>
              <Save className="size-4" />
              Salvar
            </Botao>
          </div>
        </Card>
      )}

      {/* ------------------------------------------- 1ª etapa × 2ª etapa */}
      {etapaDuplas && (
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              {
                fase: "torneio",
                titulo: "1ª etapa · Sorteio",
                descricao:
                  principal.etapa === "encerrado"
                    ? "Concluída — grupos, duplas sorteadas e chave final"
                    : "Grupos, duplas sorteadas e chave final",
              },
              {
                fase: "duplas",
                titulo: "2ª etapa · Duplas fechadas",
                descricao:
                  etapaDuplas.etapa === "encerrado"
                    ? "Concluída — torneio encerrado"
                    : "Duplas formadas, grupos, classificação e chave",
              },
            ] as { fase: Fase; titulo: string; descricao: string }[]
          ).map((aba) => {
            const ativa = visaoFase.fase === aba.fase;
            return (
              <button
                key={aba.fase}
                onClick={() => setVisaoFase((v) => ({ ...v, fase: aba.fase }))}
                className={`rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                  ativa
                    ? "border-ouro-500 bg-ouro-100 text-marinho-900 shadow-sm"
                    : "border-line bg-surface text-ink hover:border-marinho-300"
                }`}
              >
                <span className="block text-[14px] font-bold">{aba.titulo}</span>
                <span className="mt-0.5 block text-[12px] text-ink-2">{aba.descricao}</span>
              </button>
            );
          })}
        </div>
      )}

      <FluxoEtapas
        key={atual.id}
        campeonato={atual}
        principal={principal}
        temEtapaDuplas={Boolean(etapaDuplas)}
      />
    </div>
  );
}

/**
 * Passos, painel e navegação de um fluxo — o do torneio ou o da etapa de
 * duplas fechadas. Cada um guarda a própria etapa visualizada.
 */
function FluxoEtapas({
  campeonato,
  principal,
  temEtapaDuplas,
}: {
  campeonato: Campeonato;
  principal: Campeonato;
  temEtapaDuplas: boolean;
}) {
  const { estado, executar, salvando } = useDados();

  const etapaAtual: Etapa = campeonato.etapa;
  const [visao, setVisao] = useState<{ ancora: Etapa; escolhida: Etapa }>(() => ({
    ancora: etapaAtual,
    escolhida: etapaAtual === "encerrado" ? "final" : etapaAtual,
  }));

  // o campeonato avançou de etapa: a visão acompanha
  if (visao.ancora !== etapaAtual)
    setVisao({
      ancora: etapaAtual,
      escolhida: etapaAtual === "encerrado" ? "final" : etapaAtual,
    });

  const formato = formatoDo(campeonato);
  const duplasFechadas = formato === "duplas_fechadas";
  const ehEtapaDuplas = Boolean(campeonato.principalId);
  const etapas = etapasDoFormato(formato);
  const passos = etapas.filter((e) => e.chave !== "encerrado");
  const acoes = ACAO[formato];

  const encerrado = campeonato.etapa === "encerrado";
  const posicaoAtual = indiceEtapa(campeonato.etapa, formato);
  const permitido = podeAvancar(estado, campeonato);
  const podeAbrir = podeAbrirEtapaDuplas(estado, campeonato).ok;
  const escolhida = visao.escolhida;
  // a 1ª etapa fica travada enquanto a de duplas fechadas existir
  const travadoPelaEtapaDuplas = !ehEtapaDuplas && temEtapaDuplas;

  const avancar = () => executar("avancarEtapa", { campeonatoId: campeonato.id });
  const voltar = () => {
    if (!window.confirm(AVISO_AO_VOLTAR[campeonato.etapa] ?? "Voltar uma etapa?")) return;
    executar("voltarEtapa", { campeonatoId: campeonato.id });
  };
  // cada painel só edita na etapa dele (o servidor também recusa fora dela)
  const naEtapa = (...permitidas: Etapa[]) => !permitidas.includes(campeonato.etapa);
  const abrirEtapaDuplas = () =>
    executar("abrirEtapaDuplas", { campeonatoId: campeonato.id });
  const desfazerEtapaDuplas = () => {
    const confirmar = window.confirm(
      "Desfazer a etapa de duplas fechadas? As duplas montadas nela serão apagadas e o torneio volta para a chave final."
    );
    if (confirmar) executar("desfazerEtapaDuplas", { campeonatoId: principal.id });
  };

  return (
    <>
      {/* ----------------------------------------------------------- passos */}
      <nav className="scroll-x overflow-x-auto">
        <ol className="flex min-w-max items-stretch gap-2">
          {passos.map((passo, i) => {
            const alcancado = i <= posicaoAtual;
            const ativo = passo.chave === escolhida;
            const concluido = i < posicaoAtual;
            return (
              <li key={passo.chave} className="flex-1">
                <button
                  disabled={!alcancado}
                  onClick={() => setVisao((v) => ({ ...v, escolhida: passo.chave }))}
                  className={`h-full w-56 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    ativo
                      ? "border-marinho-600 bg-marinho-600 text-white shadow-sm"
                      : alcancado
                        ? "border-line bg-surface text-ink hover:border-marinho-300"
                        : "cursor-not-allowed border-dashed border-line bg-plane text-ink-3"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                        ativo
                          ? "bg-ouro-500 text-marinho-900"
                          : concluido
                            ? "bg-verde-500 text-white"
                            : "bg-plane text-ink-3"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="truncate text-[13px] font-bold">{passo.titulo}</span>
                  </span>
                  <span
                    className={`mt-1 block truncate text-[11px] ${
                      ativo ? "text-marinho-100" : "text-ink-3"
                    }`}
                  >
                    {passo.descricao}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {encerrado &&
        (travadoPelaEtapaDuplas ? (
          <Alerta tom="info">
            <strong>1ª etapa concluída.</strong> O torneio continua na{" "}
            <strong>2ª etapa · Duplas fechadas</strong>. Os dados desta etapa ficam
            disponíveis para consulta.
          </Alerta>
        ) : (
          <Alerta tom="info">
            Torneio <strong>encerrado</strong>. Os dados ficam disponíveis para consulta
            e continuam na planilha. Use “Voltar etapa” se precisar reabrir a chave final
            {podeAbrir && <> ou abra a <strong>Etapa Duplas Fechadas</strong></>}.
          </Alerta>
        ))}

      {/* ---------------------------------------------------------- painel */}
      <div>
        {escolhida === "participantes" &&
          (duplasFechadas ? (
            <EtapaInscricaoDuplas campeonato={campeonato} bloqueado={naEtapa("participantes")} />
          ) : (
            <EtapaParticipantes
              campeonato={campeonato}
              bloqueado={naEtapa("participantes", "grupos")}
            />
          ))}
        {escolhida === "grupos" &&
          (duplasFechadas ? (
            <EtapaGruposDuplas
              campeonato={campeonato}
              bloqueado={naEtapa("grupos", "classificacao")}
            />
          ) : (
            <EtapaGrupos campeonato={campeonato} bloqueado={naEtapa("grupos", "classificacao")} />
          ))}
        {escolhida === "classificacao" && <EtapaClassificacao campeonato={campeonato} />}
        {escolhida === "duplas" && !duplasFechadas && (
          <EtapaDuplas campeonato={campeonato} bloqueado={naEtapa("duplas")} />
        )}
        {escolhida === "final" && <EtapaFinal campeonato={campeonato} bloqueado={naEtapa("final")} />}
      </div>

      {/* ------------------------------------------------------- navegação */}
      <Card className="sticky bottom-3 nao-imprime">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] font-bold uppercase tracking-wide text-marinho-600">
              {ehEtapaDuplas
                ? "Etapa atual · duplas fechadas"
                : temEtapaDuplas
                  ? "Etapa atual · 1ª etapa"
                  : "Etapa atual"}
            </p>
            <p className="flex items-center gap-2 text-[14px] font-bold text-marinho-800">
              {etapas.find((e) => e.chave === campeonato.etapa)?.titulo}
              {escolhida !== campeonato.etapa && (
                <Selo tom="neutro">
                  visualizando “{etapas.find((e) => e.chave === escolhida)?.titulo}”
                </Selo>
              )}
            </p>
            {!permitido.ok && !encerrado && (
              <p className="mt-0.5 text-[12px] text-[var(--color-alerta)]">
                {permitido.motivo}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {ehEtapaDuplas && posicaoAtual === 0 && (
              <Botao variante="secundario" onClick={desfazerEtapaDuplas} disabled={salvando}>
                <Undo2 className="size-4" />
                Desfazer etapa de duplas fechadas
              </Botao>
            )}
            {posicaoAtual > 0 && !travadoPelaEtapaDuplas && (
              <Botao variante="secundario" onClick={voltar} disabled={salvando}>
                <ArrowLeft className="size-4" />
                Voltar etapa
              </Botao>
            )}
            {podeAbrir && (
              <Botao variante="ouro" onClick={abrirEtapaDuplas} disabled={salvando}>
                <Users2 className="size-4" />
                Etapa Duplas Fechadas
              </Botao>
            )}
            {!(encerrado && (podeAbrir || travadoPelaEtapaDuplas)) && (
              <Botao
                variante={campeonato.etapa === "final" ? "verde" : "primario"}
                onClick={avancar}
                disabled={salvando || encerrado || !permitido.ok}
              >
                {acoes[campeonato.etapa]}
                <ArrowRight className="size-4" />
              </Botao>
            )}
          </div>
        </div>
      </Card>
    </>
  );
}
