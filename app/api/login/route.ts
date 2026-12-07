import { abrirSesion, verificarPassword } from "@/lib/auth";
import { buscarUsuarioPorEmail } from "@/lib/usuarios";

// POST /api/login  { "email": "...", "password": "..." }
export async function POST(request: Request) {
  const cuerpo = await request.json().catch(() => null);
  const email = String(cuerpo?.email ?? "").trim().toLowerCase();
  const password = String(cuerpo?.password ?? "");

  const usuario = email ? await buscarUsuarioPorEmail(email) : undefined;
  if (!usuario || !verificarPassword(password, usuario.passwordHash)) {
    return Response.json({ error: "Credenciales inválidas" }, { status: 401 });
  }
  await abrirSesion(usuario.id);
  return Response.json({ ok: true, usuario: usuario.nombre });
}
