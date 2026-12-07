import { NextResponse } from "next/server";
import { COOKIE_SESSAO, DURACAO_SESSAO, entrar } from "@/lib/acesso";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Entrar: confere a senha e grava o cookie de sessão. */
export async function POST(request: Request) {
  let senha = "";
  try {
    senha = String(((await request.json()) as { senha?: unknown }).senha ?? "");
  } catch {
    return NextResponse.json({ erro: "Corpo inválido." }, { status: 400 });
  }

  const ficha = entrar(senha);
  if (!ficha) {
    await espera(1000); // freia tentativa de adivinhar a senha
    return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
  }

  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(COOKIE_SESSAO, ficha, {
    httpOnly: true,
    sameSite: "lax",
    // só exige HTTPS quando a conexão é HTTPS (Render); em rede local sem
    // certificado, um cookie "secure" nunca seria gravado
    secure:
      (request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "")) ===
      "https",
    path: "/",
    maxAge: DURACAO_SESSAO,
  });
  return resposta;
}

/** Sair: apaga o cookie de sessão. */
export async function DELETE() {
  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.delete(COOKIE_SESSAO);
  return resposta;
}
