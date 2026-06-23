import Link from "next/link";

import { createSupabaseServerClient } from "@/lib/supabase/server";

const euroFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

function estadoClassName(estado) {
  if (estado === "completado") {
    return "bg-emerald-100 text-emerald-800";
  }

  return "bg-amber-100 text-amber-800";
}

function formatDate(value) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function MisPedidosPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-5 px-6 py-16">
        <h1 className="text-3xl font-bold tracking-normal text-zinc-950">
          Mis pedidos
        </h1>
        <p className="text-sm leading-6 text-zinc-700">
          Inicia sesion para consultar tus pedidos.
        </p>
        <Link
          href="/login?redirect=/mis-pedidos"
          className="text-sm font-semibold text-zinc-800 underline-offset-4 hover:underline"
        >
          Iniciar sesion
        </Link>
        <Link
          href="/"
          className="text-sm font-semibold text-zinc-800 underline-offset-4 hover:underline"
        >
          Volver al inicio
        </Link>
      </main>
    );
  }

  const { data: pedidos, error } = await supabase
    .from("pedidos")
    .select("id, stripe_session_id, estado, importe, created_at")
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Supabase
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-normal text-zinc-950">
            Mis pedidos
          </h1>
        </div>
        <Link
          href="/"
          className="text-sm font-semibold text-zinc-800 underline-offset-4 hover:underline"
        >
          Nuevo pago
        </Link>
      </header>

      {error ? (
        <section className="rounded-md border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          {error.message}
        </section>
      ) : null}

      {!error && pedidos?.length === 0 ? (
        <section className="rounded-md border border-zinc-200 bg-white p-6 text-sm text-zinc-700 shadow-sm">
          Todavia no tienes pedidos.
        </section>
      ) : null}

      {!error && pedidos?.length > 0 ? (
        <section className="overflow-hidden rounded-md border border-zinc-200 bg-white shadow-sm">
          <div className="grid grid-cols-[1.1fr_1fr_0.8fr_0.7fr] gap-4 border-b border-zinc-200 bg-zinc-100 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600">
            <span>Fecha</span>
            <span>Sesion Stripe</span>
            <span>Importe</span>
            <span>Estado</span>
          </div>
          <div className="divide-y divide-zinc-200">
            {pedidos.map((pedido) => (
              <article
                key={pedido.id}
                className="grid grid-cols-1 gap-3 px-4 py-4 text-sm text-zinc-800 sm:grid-cols-[1.1fr_1fr_0.8fr_0.7fr] sm:items-center"
              >
                <time dateTime={pedido.created_at}>
                  {formatDate(pedido.created_at)}
                </time>
                <span className="break-all font-mono text-xs text-zinc-600">
                  {pedido.stripe_session_id}
                </span>
                <span className="font-semibold">
                  {euroFormatter.format(pedido.importe / 100)}
                </span>
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${estadoClassName(
                    pedido.estado,
                  )}`}
                >
                  {pedido.estado}
                </span>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
