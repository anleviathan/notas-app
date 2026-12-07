"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  crearNotaAction,
  type EstadoFormularioNota,
} from "@/app/notas/actions";
import { BotonUbicacion } from "@/components/BotonUbicacion";

const estadoInicial: EstadoFormularioNota = {
  error: null,
};

export function FormularioCrearNota() {
  const [estado, accion, pendiente] = useActionState(
    crearNotaAction,
    estadoInicial,
  );
  const [contenido, setContenido] = useState(estado.valores?.contenido ?? "");

  function agregarUbicacionAlContenido(textoUbicacion: string) {
    setContenido((prev) =>
      prev.trim() ? `${prev}\n${textoUbicacion}` : textoUbicacion,
    );
  }

  return (
    <form action={accion} className="mt-4 flex max-w-xl flex-col gap-4">
      {estado.error && (
        <p
          role="alert"
          className="rounded border border-red-500 p-3 text-red-500"
        >
          {estado.error}
        </p>
      )}
      <input
        key={`titulo-${estado.valores?.titulo ?? ""}`}
        name="titulo"
        defaultValue={estado.valores?.titulo ?? ""}
        required
        maxLength={255}
        placeholder="Título"
        className="rounded border p-2"
      />
      <textarea
        name="contenido"
        value={contenido}
        onChange={(e) => setContenido(e.target.value)}
        required
        rows={5}
        placeholder="Contenido"
        className="rounded border p-2"
      />
      <BotonUbicacion onObtenerUbicacion={agregarUbicacionAlContenido} />
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pendiente}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pendiente ? "Guardando..." : "Guardar"}
        </button>
        <Link
          href="/notas"
          className="rounded border px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}