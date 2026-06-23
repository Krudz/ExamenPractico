"use client";

import { useEffect, useMemo, useState } from "react";

const euroFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

export default function PedidoStatus({ sessionId }) {
  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const importe = useMemo(() => {
    if (!pedido) {
      return "";
    }

    return euroFormatter.format(pedido.importe / 100);
  }, [pedido]);

  useEffect(() => {
    let cancelled = false;
    let timeoutId;

    async function loadPedido() {
      try {
        const response = await fetch(
          `/api/pedidos/${encodeURIComponent(sessionId)}`,
          {
            cache: "no-store",
          },
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "No se pudo cargar el pedido");
        }

        if (cancelled) {
          return;
        }

        setPedido(data.pedido);
        setError("");
        setLoading(false);

        if (data.pedido.estado !== "completado") {
          timeoutId = window.setTimeout(loadPedido, 2500);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message);
          setLoading(false);
        }
      }
    }

    loadPedido();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [sessionId]);

  if (error) {
    return (
      <section className="rounded-md border border-red-200 bg-red-50 p-5">
        <h1 className="text-2xl font-bold text-red-950">
          No se pudo confirmar el pedido
        </h1>
        <p className="mt-2 text-sm text-red-800">{error}</p>
      </section>
    );
  }

  const isCompleted = pedido?.estado === "completado";

  return (
    <section className="rounded-md border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3">
        <p
          className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
            isCompleted
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {isCompleted ? "completado" : "pendiente"}
        </p>

        <h1 className="text-3xl font-bold tracking-normal text-zinc-950">
          {isCompleted ? "Pago completado" : "Procesando tu pago..."}
        </h1>

        <p className="text-sm leading-6 text-zinc-700">
          {loading || !pedido
            ? "Procesando tu pago..."
            : `Pedido ${pedido.stripe_session_id} por ${importe}.`}
        </p>
      </div>
    </section>
  );
}
