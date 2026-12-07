import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerNota } from "@/lib/notas";
import { requerirUsuarioId } from "@/lib/auth";

async function Detalle({
  params,
}: {
  params: PageProps<"/notas/[id]">["params"];
}) {
  const usuarioId = await requerirUsuarioId();
  const { id } = await params;
  const nota = await obtenerNota(Number(id), usuarioId);
  if (!nota) {
    notFound();
  }
  return (
    <>
      <h1 className="text-3xl font-bold">{nota.titulo}</h1>
      <p className="mt-2">{nota.contenido}</p>
      <p className="mt-2 text-sm text-zinc-500">
        {nota.creadaEn.toLocaleDateString("es-MX", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </p>
      {nota.latitud !== null && nota.longitud !== null && (
        <p className="mt-2 text-sm">
          Ubicación: {nota.latitud.toFixed(5)}, {nota.longitud.toFixed(5)}{" "}
          <a
            href={`https://www.openstreetmap.org/?mlat=${nota.latitud}&mlon=${nota.longitud}#map=16/${nota.latitud}/${nota.longitud}`}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 underline"
          >
            Ver en mapa
          </a>
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <Link
          href={`/notas/${nota.id}/editar`}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Editar
        </Link>
        <Link
          href={`/notas/${nota.id}/borrar`}
          className="rounded border border-red-600 px-4 py-2 text-red-600 hover:bg-red-50"
        >
          Borrar
        </Link>
      </div>
    </>
  );
}

export default function NotaPage({ params }: PageProps<"/notas/[id]">) {
  return (
    <main className="break-words p-4 md:p-8">
      <Suspense fallback={<p>Cargando nota...</p>}>
        <Detalle params={params} />
      </Suspense>
    </main>
  );
}