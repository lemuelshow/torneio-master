import { NextResponse } from "next/server";
import { erroDeArmazenamento, lerEstado } from "@/lib/armazenamento";
import { montarWorkbook } from "@/lib/excel";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Baixa uma cópia .xlsx dos dados atuais. */
export async function GET() {
  try {
    const estado = await lerEstado();
    const wb = await montarWorkbook(estado);
    const buffer = await wb.xlsx.writeBuffer();
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="torneio-futevolei.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return NextResponse.json({ erro: erroDeArmazenamento(e) }, { status: 500 });
  }
}
