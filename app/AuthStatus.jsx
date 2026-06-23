"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthStatus() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const supabase = createSupabaseBrowserClient();

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!cancelled) {
        setEmail(user?.email || "");
        setLoading(false);
      }
    }

    loadUser();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setEmail("");
    router.refresh();
  }

  if (loading) {
    return <span className="text-sm text-zinc-500">Comprobando sesion...</span>;
  }

  if (!email) {
    return (
      <Link
        href="/login"
        className="text-sm font-semibold text-zinc-800 underline-offset-4 hover:underline"
      >
        Iniciar sesion
      </Link>
    );
  }

  return (
    <div className="flex flex-col gap-2 text-sm text-zinc-700 sm:flex-row sm:items-center">
      <span className="break-all">{email}</span>
      <button
        type="button"
        onClick={handleSignOut}
        className="w-fit font-semibold text-zinc-900 underline-offset-4 hover:underline"
      >
        Salir
      </button>
    </div>
  );
}
