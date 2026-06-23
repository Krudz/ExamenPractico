import Link from "next/link";

export default function PagoCanceladoPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-5 px-6 py-16">
      <section className="rounded-md border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold tracking-normal text-zinc-950">
          Pago cancelado
        </h1>
        <p className="mt-3 text-sm leading-6 text-zinc-700">
          No se ha completado el checkout.
        </p>
      </section>

      <Link
        href="/"
        className="text-sm font-semibold text-zinc-800 underline-offset-4 hover:underline"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
