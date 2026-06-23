import Link from "next/link";

import PedidoStatus from "@/app/pago/exito/PedidoStatus";

export default async function PagoExitoPage({ searchParams }) {
  const params = await searchParams;
  const sessionId = params?.session_id;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      {sessionId ? (
        <PedidoStatus sessionId={sessionId} />
      ) : (
        <section className="rounded-md border border-zinc-200 bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold tracking-normal text-zinc-950">
            Falta el identificador de Stripe
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-700">
            No se recibio el parametro session_id en la URL.
          </p>
        </section>
      )}

      <Link
        href="/mis-pedidos"
        className="text-sm font-semibold text-zinc-800 underline-offset-4 hover:underline"
      >
        Ver mis pedidos
      </Link>
    </main>
  );
}
