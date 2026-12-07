import Link from "next/link";
import { cerrarSesionAction } from "@/app/auth/actions";
import { usuarioIdActual } from "@/lib/auth";
import { obtenerUsuario } from "@/lib/usuarios";

export async function NavUsuario() {
  const id = await usuarioIdActual();
  const usuario = id ? await obtenerUsuario(id) : undefined;

  if (!usuario) {
    return (
      <div className="ml-auto flex gap-4">
        <Link href="/login" className="hover:underline">
          Iniciar sesión
        </Link>
        <Link href="/registro" className="hover:underline">
          Registrarse
        </Link>
      </div>
    );
  }

  return (
    <div className="ml-auto flex items-center gap-3">
      <span className="text-sm text-zinc-500">{usuario.nombre}</span>
      <form action={cerrarSesionAction}>
        <button type="submit" className="text-sm hover:underline">
          Salir
        </button>
      </form>
    </div>
  );
}
