import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO, sessaoValida } from "@/lib/acesso";

/**
 * Porteiro do sistema: com SENHA_ACESSO definida, quem não tem sessão vai
 * para /login (páginas) ou recebe 401 (APIs). As rotas de API conferem a
 * sessão de novo por conta própria — o proxy é a primeira barreira, não a única.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/login" || pathname === "/api/login") return NextResponse.next();
  if (sessaoValida(request.cookies.get(COOKIE_SESSAO)?.value)) return NextResponse.next();

  if (pathname.startsWith("/api/"))
    return NextResponse.json({ erro: "Sessão expirada. Entre de novo." }, { status: 401 });

  const destino = new URL("/login", request.url);
  if (pathname !== "/") destino.searchParams.set("de", pathname + search);
  return NextResponse.redirect(destino);
}

export const config = {
  // tudo, menos os arquivos estáticos (JS/CSS do Next, logo e ícone)
  matcher: ["/((?!_next/static|_next/image|icon.png|logo.png|logo-pequena.png|favicon.ico).*)"],
};
