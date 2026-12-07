"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  loginAction,
  registrarAction,
  type EstadoAuth,
} from "@/app/auth/actions";

const inicial: EstadoAuth = { error: null };

export function FormularioAuth({ modo }: { modo: "login" | "registro" }) {
  const esRegistro = modo === "registro";
  const [estado, accion, pendiente] = useActionState(
    esRegistro ? registrarAction : loginAction,
    inicial,
  );

  return (
    <form action={accion} className="mt-4 flex max-w-sm flex-col gap-4">
      {estado.error && (
        <p role="alert" className="rounded border border-red-500 p-3 text-red-500">
          {estado.error}
        </p>
      )}
      {esRegistro && (
        <input
          name="nombre"
          required
          maxLength={100}
          placeholder="Nombre"
          autoComplete="name"
          className="rounded border p-2"
        />
      )}
      <input
        name="email"
        type="email"
        required
        placeholder="Correo"
        autoComplete="email"
        className="rounded border p-2"
      />
      <input
        name="password"
        type="password"
        required
        minLength={esRegistro ? 8 : undefined}
        placeholder="Contraseña"
        autoComplete={esRegistro ? "new-password" : "current-password"}
        className="rounded border p-2"
      />
      <button
        type="submit"
        disabled={pendiente}
        className="self-start rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {pendiente ? "Enviando..." : esRegistro ? "Crear cuenta" : "Entrar"}
      </button>
      <p className="text-sm">
        {esRegistro ? "¿Ya tienes cuenta? " : "¿No tienes cuenta? "}
        <Link
          href={esRegistro ? "/login" : "/registro"}
          className="text-blue-600 underline"
        >
          {esRegistro ? "Inicia sesión" : "Regístrate"}
        </Link>
      </p>
    </form>
  );
}
