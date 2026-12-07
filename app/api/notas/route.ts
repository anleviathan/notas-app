import { usuarioIdActual } from "@/lib/auth";
import { obtenerNotas } from "@/lib/notas";

// GET /api/notas -> notas del usuario con sesión
export async function GET() {
  const usuarioId = await usuarioIdActual();
  if (!usuarioId) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }
  return Response.json(await obtenerNotas(usuarioId, { incluirArchivadas: true }));
}
