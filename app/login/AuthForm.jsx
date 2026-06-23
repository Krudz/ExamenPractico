"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthForm({ redirectTo = "/" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const safeRedirect =
    redirectTo.startsWith("/") && !redirectTo.startsWith("//")
      ? redirectTo
      : "/";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    const authCall =
      mode === "login"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password });

    const { data, error: authError } = await authCall;

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (mode === "signup" && !data.session) {
      setMessage("Cuenta creada. Revisa tu email si Supabase pide confirmar la cuenta.");
      setLoading(false);
      return;
    }

    router.replace(safeRedirect);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-md flex-col gap-5 rounded-md border border-zinc-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-normal text-zinc-950">
          {mode === "login" ? "Iniciar sesion" : "Crear cuenta"}
        </h1>
        <p className="text-sm leading-6 text-zinc-700">
          Necesitas una sesion de Supabase para crear el pedido y asociarlo a
          tu usuario.
        </p>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-800">
        Email
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoComplete="email"
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-950"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-800">
        Contrasena
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={6}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-950"
        />
      </label>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-wait disabled:bg-zinc-500"
      >
        {loading
          ? "Procesando..."
          : mode === "login"
            ? "Entrar"
            : "Crear cuenta"}
      </button>

      <div className="flex flex-col gap-2 text-sm text-zinc-700">
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError("");
            setMessage("");
          }}
          className="w-fit font-semibold text-zinc-900 underline-offset-4 hover:underline"
        >
          {mode === "login"
            ? "No tengo cuenta"
            : "Ya tengo cuenta"}
        </button>
        <Link
          href="/"
          className="w-fit font-semibold text-zinc-900 underline-offset-4 hover:underline"
        >
          Volver al inicio
        </Link>
      </div>
    </form>
  );
}
