import { and, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { notas } from "@/db/schema";

export type Nota = typeof notas.$inferSelect;

export async function obtenerNotas(
  usuarioId: number,
  opciones?: { incluirArchivadas?: boolean; busqueda?: string },
): Promise<Nota[]> {
  const condiciones = [eq(notas.usuarioId, usuarioId)];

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

  return db
    .select()
    .from(notas)
    .where(and(...condiciones))
    .orderBy(notas.id);
}

export async function crearNota(
  usuarioId: number,
  datos: {
    titulo: string;
    contenido: string;
    latitud: number | null;
    longitud: number | null;
  },
) {
  await db.insert(notas).values({ ...datos, usuarioId });
}

export async function obtenerNota(
  id: number,
  usuarioId: number,
): Promise<Nota | undefined> {
  if (!Number.isInteger(id)) return undefined;
  const [nota] = await db
    .select()
    .from(notas)
    .where(and(eq(notas.id, id), eq(notas.usuarioId, usuarioId)));
  return nota;
}

export async function editarNota(
  id: number,
  usuarioId: number,
  datos: { titulo: string; contenido: string },
) {
  await db
    .update(notas)
    .set(datos)
    .where(
      and(
        eq(notas.id, id),
        eq(notas.usuarioId, usuarioId),
        eq(notas.archivada, false),
      ),
    );
}

export async function borrarNota(id: number, usuarioId: number) {
  await db
    .delete(notas)
    .where(and(eq(notas.id, id), eq(notas.usuarioId, usuarioId)));
}

export async function archivarNota(id: number, usuarioId: number) {
  await db
    .update(notas)
    .set({ archivada: true })
    .where(
      and(
        eq(notas.id, id),
        eq(notas.usuarioId, usuarioId),
        eq(notas.archivada, false),
      ),
    );
}
