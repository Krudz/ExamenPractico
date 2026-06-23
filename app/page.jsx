
import Link from "next/link";

import AuthStatus from "@/app/AuthStatus";
import CheckoutButton from "@/app/CheckoutButton";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8 px-6 py-16">
      <div className="flex justify-end">
        <AuthStatus />
      </div>

      <section className="flex flex-col gap-5">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
          Stripe + Supabase
        </p>
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl font-bold tracking-normal text-zinc-950">
            Checkout con pedidos persistidos
          </h1>
          <p className="max-w-2xl text-base leading-7 text-zinc-700">
            Crea una sesion de Checkout, guarda el pedido en Supabase y confirma
            el estado final con el webhook de Stripe.
          </p>
        </div>
      </section>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <CheckoutButton />
        <Link
          href="/mis-pedidos"
          className="text-sm font-semibold text-zinc-800 underline-offset-4 hover:underline"
        >
          Ver mis pedidos
        </Link>
      </div>
    </main>
  );
}
