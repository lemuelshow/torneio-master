import Image from "next/image";

/**
 * Escudo do torneio. A moldura branca fina descola o azul-royal da arte do
 * fundo marinho do sistema — sem ela o escudo "afunda" no painel escuro.
 */
export function Escudo({
  tamanho = 44,
  prioridade,
  className,
}: {
  tamanho?: number;
  prioridade?: boolean;
  className?: string;
}) {
  return (
    <Image
      src="/logo.png"
      alt="Futevôlei Master Brasil"
      width={tamanho}
      height={tamanho}
      loading={prioridade ? "eager" : undefined}
      fetchPriority={prioridade ? "high" : undefined}
      className={`shrink-0 rounded-[16%] shadow-[0_10px_28px_-6px_rgba(0,0,0,0.55)] ring-2 ring-white/85 ${className ?? ""}`}
      style={{ width: tamanho, height: "auto" }}
    />
  );
}

/**
 * Nome da organização em destaque, no espírito da arte: caixa alta, peso
 * máximo, e a última palavra (o "BRASIL") em dourado.
 */
export function NomeDaMarca({ nome, className }: { nome: string; className?: string }) {
  const palavras = nome.trim().toUpperCase().split(/\s+/);
  const destaque = palavras.length > 1 ? palavras.pop() : "";
  return (
    <span className={`font-black uppercase leading-[0.95] tracking-tight ${className ?? ""}`}>
      {palavras.join(" ")}
      {destaque && <span className="text-ouro-500"> {destaque}</span>}
    </span>
  );
}

/** Faixa fina com as cores da bandeira — assinatura visual do sistema. */
export function FaixaBandeira({ className }: { className?: string }) {
  return <div aria-hidden className={`faixa-bandeira h-1 w-full ${className ?? ""}`} />;
}
