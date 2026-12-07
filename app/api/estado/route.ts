import { NextResponse } from "next/server";
import { CAMINHO_PLANILHA, erroDeArmazenamento, lerEstado } from "@/lib/armazenamento";
import { categoriasAtivas } from "@/lib/regras";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const estado = await lerEstado();
    return NextResponse.json({
      estado,
      categorias: categoriasAtivas(estado.config),
      planilha: CAMINHO_PLANILHA,
    });
  } catch (e) {
    return NextResponse.json({ erro: erroDeArmazenamento(e) }, { status: 500 });
  }
}
