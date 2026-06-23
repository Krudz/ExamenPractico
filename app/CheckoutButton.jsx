"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CheckoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCheckout() {
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
      });
      const data = await response.json();

      if (response.status === 401) {
        router.push("/login?redirect=/");
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "No se pudo crear la sesion de pago");
      }

      window.location.assign(data.url);
    } catch (checkoutError) {
      setError(checkoutError.message);
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handleCheckout}
        disabled={loading}
        className="w-fit rounded-md bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-wait disabled:bg-zinc-500"
      >
        {loading ? "Abriendo Stripe..." : "Pagar ahora"}
      </button>
      {error ? <p className="max-w-md text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
