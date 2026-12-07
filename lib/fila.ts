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
