"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { requerirUsuarioId } from "@/lib/auth";
import {
  archivarNota,
  borrarNota,
  crearNota,
  editarNota,
  obtenerNota,
} from "@/lib/notas";

const esquemaNota = z.object({
  titulo: z.string().trim().min(1, "El título es obligatorio").max(255),
  contenido: z.string().trim().min(1, "El contenido es obligatorio"),
});

export type EstadoFormularioNota = {
  error: string | null;
  valores?: { titulo: string; contenido: string };
};

function leerCoordenada(valor: FormDataEntryValue | null, max: number) {
  if (typeof valor !== "string" || valor.trim() === "") return null;
  const n = Number(valor);
  return Number.isFinite(n) && Math.abs(n) <= max ? n : null;
}

export async function crearNotaAction(
  _estadoAnterior: EstadoFormularioNota,
  formData: FormData,
): Promise<EstadoFormularioNota> {
  const usuarioId = await requerirUsuarioId();
  const tituloCrudo = String(formData.get("titulo") ?? "");
  const contenidoCrudo = String(formData.get("contenido") ?? "");

  const resultado = esquemaNota.safeParse({
    titulo: tituloCrudo,
    contenido: contenidoCrudo,
  });

  if (!resultado.success) {
    return {
      error: resultado.error.issues[0].message,
      valores: { titulo: tituloCrudo, contenido: contenidoCrudo },
    };
  }

  await crearNota(usuarioId, {
    ...resultado.data,
    latitud: leerCoordenada(formData.get("latitud"), 90),
    longitud: leerCoordenada(formData.get("longitud"), 180),
  });
  revalidatePath("/notas");
  redirect("/notas");
}

export async function editarNotaAction(id: number, formData: FormData) {
  const usuarioId = await requerirUsuarioId();
  if (!Number.isInteger(id) || id <= 0) throw new Error("ID de nota inválido");

  const existente = await obtenerNota(id, usuarioId);
  if (!existente) notFound();

  const resultado = esquemaNota.safeParse({
    titulo: formData.get("titulo"),
    contenido: formData.get("contenido"),
  });
  if (!resultado.success) throw new Error(resultado.error.issues[0].message);

  await editarNota(id, usuarioId, resultado.data);
  revalidatePath("/notas");
  revalidatePath(`/notas/${id}`);
  redirect(`/notas/${id}`);
}

export async function borrarNotaAction(id: number) {
  const usuarioId = await requerirUsuarioId();
  if (!Number.isInteger(id) || id <= 0) throw new Error("ID de nota inválido");

  const existente = await obtenerNota(id, usuarioId);
  if (!existente) notFound();

  await borrarNota(id, usuarioId);
  revalidatePath("/notas");
  redirect("/notas");
}

export async function archivarNotaAction(id: number) {
  const usuarioId = await requerirUsuarioId();
  if (!Number.isInteger(id) || id <= 0) throw new Error("ID de nota inválido");

  const existente = await obtenerNota(id, usuarioId);
  if (!existente) notFound();

  await archivarNota(id, usuarioId);
  revalidatePath("/notas");
  revalidatePath(`/notas/${id}`);
  redirect("/notas");
}