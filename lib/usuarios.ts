import { eq } from "drizzle-orm";
import { db } from "@/db";
import { usuarios } from "@/db/schema";

export async function buscarUsuarioPorEmail(email: string) {
  const [u] = await db.select().from(usuarios).where(eq(usuarios.email, email));
  return u;
}

export async function obtenerUsuario(id: number) {
  const [u] = await db.select().from(usuarios).where(eq(usuarios.id, id));
  return u;
}

export async function crearUsuario(datos: {
  nombre: string;
  email: string;
  passwordHash: string;
}) {
  const [u] = await db.insert(usuarios).values(datos).returning({
    id: usuarios.id,
  });
  return u;
}
