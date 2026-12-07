"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import {
  abrirSesion,
  cerrarSesion,
  hashPassword,
  verificarPassword,
} from "@/lib/auth";
import { buscarUsuarioPorEmail, crearUsuario } from "@/lib/usuarios";

export type EstadoAuth = { error: string | null };

const esquemaRegistro = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio").max(100),
  email: z.string().trim().toLowerCase().email("Correo inválido").max(255),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

const esquemaLogin = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export async function registrarAction(
  _estado: EstadoAuth,
  formData: FormData,
): Promise<EstadoAuth> {
  const r = esquemaRegistro.safeParse({
    nombre: formData.get("nombre"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!r.success) return { error: r.error.issues[0].message };

  if (await buscarUsuarioPorEmail(r.data.email)) {
    return { error: "Ese correo ya está registrado" };
  }

  const usuario = await crearUsuario({
    nombre: r.data.nombre,
    email: r.data.email,
    passwordHash: hashPassword(r.data.password),
  });
  await abrirSesion(usuario.id);
  redirect("/notas");
}

export async function loginAction(
  _estado: EstadoAuth,
  formData: FormData,
): Promise<EstadoAuth> {
  const r = esquemaLogin.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!r.success) return { error: r.error.issues[0].message };

  const usuario = await buscarUsuarioPorEmail(r.data.email);
  if (!usuario || !verificarPassword(r.data.password, usuario.passwordHash)) {
    return { error: "Correo o contraseña incorrectos" };
  }

  await abrirSesion(usuario.id);
  redirect("/notas");
}

export async function cerrarSesionAction() {
  await cerrarSesion();
  redirect("/login");
}
