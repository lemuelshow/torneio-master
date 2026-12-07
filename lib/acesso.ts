import crypto from "node:crypto";

/**
 * Acesso por senha única, definida na variável de ambiente SENHA_ACESSO.
 *
 * - Sem a variável (uso local, pelo INICIAR.bat) o sistema fica aberto, como
 *   sempre foi.
 * - Com ela (servidor na internet, ex.: Render) toda página e toda API exigem
 *   login. O cookie guarda só um HMAC derivado da senha: trocar a senha
 *   derruba todas as sessões abertas.
 */

export const COOKIE_SESSAO = "torneio_sessao";
export const DURACAO_SESSAO = 60 * 60 * 24 * 30; // 30 dias, em segundos

const senha = () => process.env.SENHA_ACESSO ?? "";

export const acessoProtegido = () => senha().length > 0;

const fichaDaSessao = () =>
  crypto.createHmac("sha256", senha()).update("torneio-sessao-v1").digest("hex");

const iguais = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/** O valor do cookie dá acesso? (Sempre sim quando não há senha configurada.) */
export function sessaoValida(valorDoCookie: string | undefined): boolean {
  if (!acessoProtegido()) return true;
  return Boolean(valorDoCookie) && iguais(valorDoCookie as string, fichaDaSessao());
}

/** Confere a senha digitada; devolve o valor do cookie de sessão, ou null. */
export function entrar(senhaDigitada: string): string | null {
  if (!acessoProtegido()) return fichaDaSessao();
  return iguais(senhaDigitada, senha()) ? fichaDaSessao() : null;
}
