import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerNota } from "@/lib/notas";
import { editarNotaAction } from "@/app/notas/actions";
import { requerirUsuarioId } from "@/lib/auth";
async function FormularioEditar({
  params,
}: {
  params: PageProps<"/notas/[id]/editar">["params"];
}) {
 const usuarioId = await requerirUsuarioId();
  const { id } = await params;
  const idNum = Number(id);
  const nota = await obtenerNota(idNum, usuarioId);
  if (!nota) {
    notFound();
  }

  const accion = editarNotaAction.bind(null, nota.id);

  return (
    <>
      <h1 className="text-3xl font-bold">Editar nota</h1>
      <form action={accion} className="mt-4 flex max-w-xl flex-col gap-4">
        <input
          name="titulo"
          required
          maxLength={255}
          defaultValue={nota.titulo}
          className="rounded border p-2"
        />
        <textarea
          name="contenido"
          required
          rows={5}
          defaultValue={nota.contenido}
          className="rounded border p-2"
        />
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Guardar cambios
          </button>
          <Link
            href={`/notas/${nota.id}`}
            className="rounded border px-4 py-2 hover:bg-zinc-100"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </>
  );
}

export default function EditarNotaPage({
  params,
}: PageProps<"/notas/[id]/editar">) {
  return (
    <main className="p-4 md:p-8">
      <Suspense fallback={<p>Cargando...</p>}>
        <FormularioEditar params={params} />
      </Suspense>
    </main>
  );
}