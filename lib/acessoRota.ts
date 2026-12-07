import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_SESSAO, sessaoValida } from "./acesso";

/**
 * Checagem de sessão dentro de cada rota de API (além do proxy). Devolve a
 * resposta 401 pronta quando não há acesso, ou null para seguir.
 */
export async function semAcesso(): Promise<NextResponse | null> {
  const valor = (await cookies()).get(COOKIE_SESSAO)?.value;
  return sessaoValida(valor)
    ? null
    : NextResponse.json({ erro: "Sessão expirada. Entre de novo." }, { status: 401 });
}

/**
 * Fila de gravação: cada ação lê o estado inteiro, altera e grava tudo de
 * volta. Duas ações ao mesmo tempo (dois mesários lançando placar) faziam a
 * segunda apagar a primeira. Na fila, uma termina antes da outra começar.
 * Vale para todos os aparelhos que usam o mesmo servidor.
 */
let cauda: Promise<unknown> = Promise.resolve();
export function naFila<T>(tarefa: () => Promise<T>): Promise<T> {
  const vez = cauda.then(tarefa, tarefa);
  cauda = vez.catch(() => {});
  return vez;
}
