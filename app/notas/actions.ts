"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearNota } from "@/lib/notas";
import { obtenerNota } from "@/lib/notas";
import { notFound } from "next/navigation";
import { editarNota } from "@/lib/notas";
import { borrarNota } from "@/lib/notas";
import { archivarNota } from "@/lib/notas";
const esquemaNota = z.object({
  titulo: z.string().trim().min(1, "El título es obligatorio").max(255),
  contenido: z.string().trim().min(1, "El contenido es obligatorio"),
});

export type EstadoFormularioNota = {
  error: string | null;
  valores?: {
    titulo: string;
    contenido: string;
  };
};

export async function crearNotaAction(
  _estadoAnterior: EstadoFormularioNota,
  formData: FormData,
): Promise<EstadoFormularioNota> {
  const tituloCrudo = String(formData.get("titulo") ?? "");
  const contenidoCrudo = String(formData.get("contenido") ?? "");

  const resultado = esquemaNota.safeParse({
    titulo: tituloCrudo,
    contenido: contenidoCrudo,
  });

  if (!resultado.success) {
    return {
      error: resultado.error.issues[0].message,
      valores: {
        titulo: tituloCrudo,
        contenido: contenidoCrudo,
      },
    };
  }

  await crearNota(resultado.data);
  revalidatePath("/notas");
  redirect("/notas");
}
export async function editarNotaAction(id: number, formData: FormData) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("ID de nota inválido");
  }

  const existente = await obtenerNota(id);
  if (!existente) {
    notFound();
  }

  const resultado = esquemaNota.safeParse({
    titulo: formData.get("titulo"),
    contenido: formData.get("contenido"),
  });
  if (!resultado.success) {
    throw new Error(resultado.error.issues[0].message);
  }

  await editarNota(id, resultado.data);
  revalidatePath("/notas");
  revalidatePath(`/notas/${id}`);
  redirect(`/notas/${id}`);
}

export async function borrarNotaAction(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("ID de nota inválido");
  }

  const existente = await obtenerNota(id);
  if (!existente) {
    notFound();
  }

  await borrarNota(id);
  revalidatePath("/notas");
  redirect("/notas");
}

export async function archivarNotaAction(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("ID de nota inválido");
  }

  const existente = await obtenerNota(id);
  if (!existente) {
    notFound();
  }

  await archivarNota(id);
  revalidatePath("/notas");
  revalidatePath(`/notas/${id}`);
  redirect("/notas");
}