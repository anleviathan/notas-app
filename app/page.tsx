import Link from "next/link";

export default function HomePage() {
  return (
    <main className="p-4 md:p-8">
      <h1 className="text-3xl font-bold">Mis notas</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Página principal de tu aplicación de notas.
      </p>
      <Link
        href="/notas"
        className="mt-4 inline-block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        Ir a Mis notas
      </Link>
    </main>
  );
}