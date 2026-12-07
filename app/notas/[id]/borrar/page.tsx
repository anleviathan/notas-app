import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerNota } from "@/lib/notas";
import { borrarNotaAction } from "@/app/notas/actions";
import { requerirUsuarioId } from "@/lib/auth";
async function ConfirmarBorrado({
  params,
}: {
  params: PageProps<"/notas/[id]/borrar">["params"];
}) {
 const usuarioId = await requerirUsuarioId();
  const { id } = await params;
  const nota = await obtenerNota(Number(id), usuarioId);

  if (!nota) {
    notFound();
  }

  const accionBorrarConId = borrarNotaAction.bind(null, nota.id);

  return (
    <div className="mt-4 max-w-xl rounded-lg border p-4">
      <p>
        ¿Seguro que deseas borrar la nota{" "}
        <span className="font-semibold">“{nota.titulo}”</span>? Esta acción
        no se puede deshacer.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <form action={accionBorrarConId}>
          <button
            type="submit"
            className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Confirmar
          </button>
        </form>
        <Link
          href={`/notas/${nota.id}`}
          className="rounded border px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          Cancelar
        </Link>
      </div>
    </div>
  );
}

export default function BorrarNotaPage({
  params,
}: PageProps<"/notas/[id]/borrar">) {
  return (
    <main className="p-4 md:p-8">
      <h1 className="text-3xl font-bold">Borrar nota</h1>
      <Suspense fallback={<p className="mt-4">Cargando nota...</p>}>
        <ConfirmarBorrado params={params} />
      </Suspense>
    </main>
  );
}