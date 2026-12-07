import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "sesion";
const DURACION = 7 * 24 * 60 * 60; // 7 días, en segundos

function secreto(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) {
    throw new Error("Falta AUTH_SECRET en .env (mínimo 16 caracteres)");
  }
  return s;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verificarPassword(password: string, guardado: string): boolean {
  const [salt, hash] = guardado.split(":");
  if (!salt || !hash) return false;
  const calculado = scryptSync(password, salt, 64);
  const original = Buffer.from(hash, "hex");
  return (
    original.length === calculado.length && timingSafeEqual(original, calculado)
  );
}

function firmar(valor: string): string {
  return createHmac("sha256", secreto()).update(valor).digest("hex");
}

function crearToken(usuarioId: number): string {
  const expira = Math.floor(Date.now() / 1000) + DURACION;
  const valor = `${usuarioId}.${expira}`;
  return `${valor}.${firmar(valor)}`;
}

function leerToken(token: string): number | null {
  const partes = token.split(".");
  if (partes.length !== 3) return null;
  const [id, expira, firma] = partes;
  const a = Buffer.from(firma);
  const b = Buffer.from(firmar(`${id}.${expira}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (Number(expira) < Date.now() / 1000) return null;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function abrirSesion(usuarioId: number) {
  (await cookies()).set(COOKIE, crearToken(usuarioId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION,
  });
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE);
}

export async function usuarioIdActual(): Promise<number | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? leerToken(token) : null;
}

export async function requerirUsuarioId(): Promise<number> {
  const id = await usuarioIdActual();
  if (!id) redirect("/login");
  return id;
}
