import { Suspense } from "react";
import Link from "next/link";
import { obtenerNotas } from "@/lib/notas";
import { BotonUbicacion } from "@/components/BotonUbicacion";
import { requerirUsuarioId } from "@/lib/auth";
function formatearFecha(fecha: Date) {
  return fecha.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function ContenidoNotas({
  searchParams,
}: {
  searchParams: PageProps<"/notas">["searchParams"];
}) {
 const usuarioId = await requerirUsuarioId();
  const resuelto = await searchParams;
  const mostrarArchivadas = resuelto.archivadas === "1";
  const busqueda =
    typeof resuelto.q === "string" ? resuelto.q.trim() : "";

  const notas = await obtenerNotas(usuarioId,{
    incluirArchivadas: mostrarArchivadas,
    busqueda,
  });

  const urlArchivadas = (() => {
    const params = new URLSearchParams();
    if (!mostrarArchivadas) params.set("archivadas", "1");
    if (busqueda) params.set("q", busqueda);
    const query = params.toString();
    return query ? `/notas?${query}` : "/notas";
  })();

  const urlLimpiar = mostrarArchivadas ? "/notas?archivadas=1" : "/notas";

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link
          href="/notas/nueva"
          className="inline-block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Nueva nota
        </Link>
        <Link
          href={urlArchivadas}
          className="inline-block rounded border px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          {mostrarArchivadas ? "Ocultar archivadas" : "Mostrar archivadas"}
        </Link>
     
      </div>
      <div className="mt-4">
        <BotonUbicacion />
      </div>
     
      <form
        method="GET"
        action="/notas"
        className="mt-4 flex flex-wrap items-center gap-2"
      >
        {mostrarArchivadas && (
          <input type="hidden" name="archivadas" value="1" />
        )}
        <input
          type="search"
          name="q"
          defaultValue={busqueda}
          placeholder="Buscar por título o contenido..."
          className="w-full max-w-sm rounded border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded bg-zinc-800 px-4 py-2 text-sm text-white hover:bg-zinc-700"
        >
          Filtrar
        </button>
        {busqueda && (
          <Link
            href={urlLimpiar}
            className="rounded border px-3 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Limpiar
          </Link>
        )}
      </form>

      {notas.length === 0 ? (
        <p className="mt-4 text-zinc-500">
          {busqueda
            ? `No se encontraron notas para “${busqueda}”.`
            : "No hay notas todavía."}
        </p>
      ) : (
        <>
          {/* Vista móvil: tarjetas */}
          <ul className="mt-4 flex flex-col gap-3 md:hidden">
            {notas.map((nota) => (
              <li key={nota.id} className="break-words rounded-lg border p-4">
                <Link
                  href={`/notas/${nota.id}`}
                  className="text-lg font-medium hover:underline"
                >
                  {nota.titulo}
                </Link>
                <p className="mt-1 text-sm text-zinc-500">
                  {formatearFecha(nota.creadaEn)}
                </p>
                <div className="mt-3 flex gap-3 text-sm">
                  <Link
                    href={`/notas/${nota.id}/editar`}
                    className="text-blue-600 hover:underline"
                  >
                    Editar
                  </Link>
                  <Link
                    href={`/notas/${nota.id}/borrar`}
                    className="text-red-600 hover:underline"
                  >
                    Borrar
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {/* Vista escritorio: tabla */}
          <div className="mt-4 hidden overflow-x-auto rounded-lg border md:block">
            <table className="w-full border-collapse text-left">
              <thead className="border-b bg-zinc-50 text-sm dark:bg-zinc-900">
                <tr>
                  <th className="px-4 py-3 font-semibold">Título</th>
                  <th className="px-4 py-3 font-semibold">Creada</th>
                  <th className="px-4 py-3 font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {notas.map((nota) => (
                  <tr key={nota.id}>
                    <td className="break-words px-4 py-3">
                      <Link
                        href={`/notas/${nota.id}`}
                        className="font-medium hover:underline"
                      >
                        {nota.titulo}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-500">
                      {formatearFecha(nota.creadaEn)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      <div className="flex gap-3">
                        <Link
                          href={`/notas/${nota.id}/editar`}
                          className="text-blue-600 hover:underline"
                        >
                          Editar
                        </Link>
                        <Link
                          href={`/notas/${nota.id}/borrar`}
                          className="text-red-600 hover:underline"
                        >
                          Borrar
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

export default function NotasPage({ searchParams }: PageProps<"/notas">) {
  return (
    <main className="p-4 md:p-8">
      <h1 className="text-3xl font-bold">Mis notas</h1>
      <Suspense fallback={<p className="mt-4">Cargando notas...</p>}>
        <ContenidoNotas searchParams={searchParams} />
      </Suspense>
    </main>
  );
}