import { and, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { notas } from "@/db/schema";

export type Nota = typeof notas.$inferSelect;

export async function obtenerNotas(opciones?: {
  incluirArchivadas?: boolean;
  busqueda?: string;
}): Promise<Nota[]> {
  const condiciones = [];

  if (!opciones?.incluirArchivadas) {
    condiciones.push(eq(notas.archivada, false));
  }

  const texto = opciones?.busqueda?.trim();
  if (texto) {
    const patron = `%${texto}%`;
    condiciones.push(
      or(ilike(notas.titulo, patron), ilike(notas.contenido, patron))!,
    );
  }

  if (condiciones.length > 0) {
    return db
      .select()
      .from(notas)
      .where(and(...condiciones))
      .orderBy(notas.id);
  }

  return db.select().from(notas).orderBy(notas.id);
}
export async function crearNota(datos: { titulo: string; contenido: string }) {
  await db.insert(notas).values(datos);
}
export async function obtenerNota(id: number): Promise<Nota | undefined> {
  if (!Number.isInteger(id)) return undefined;
  const [nota] = await db.select().from(notas).where(eq(notas.id, id));
  return nota;
  

}
export async function editarNota(
  id: number,
  datos: { titulo: string; contenido: string },
) {
  await db
    .update(notas)
    .set(datos)
    .where(and(eq(notas.id, id), eq(notas.archivada, false)));
}

export async function borrarNota(id: number) {
  await db.delete(notas).where(eq(notas.id, id));
}
export async function archivarNota(id: number) {
  await db
    .update(notas)
    .set({ archivada: true })
    .where(and(eq(notas.id, id), eq(notas.archivada, false)));
}