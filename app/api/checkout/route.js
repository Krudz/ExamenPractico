import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { getStripe } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

function getCheckoutAmount() {
  const amount = Number(process.env.STRIPE_PRODUCT_AMOUNT ?? 1999);

  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("STRIPE_PRODUCT_AMOUNT must be a positive integer in cents");
  }

  return amount;
}

function getSiteOrigin(headersList) {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    headersList.get("origin") ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export async function POST() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const headersList = await headers();
  const origin = getSiteOrigin(headersList);
  const importe = getCheckoutAmount();
  const productName = process.env.STRIPE_PRODUCT_NAME || "Pedido";
  const currency = process.env.STRIPE_PRODUCT_CURRENCY || "eur";
  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency,
          unit_amount: importe,
          product_data: {
            name: productName,
          },
        },
      },
    ],
    success_url: `${origin}/pago/exito?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pago/cancelado`,
    client_reference_id: user.id,
    metadata: {
      user_id: user.id,
    },
  });

  if (!session.url) {
    return NextResponse.json(
      { error: "Stripe no devolvio una URL de Checkout" },
      { status: 500 },
    );
  }

  const supabaseAdmin = createSupabaseAdminClient();
  const { error: insertError } = await supabaseAdmin.from("pedidos").insert({
    user_id: user.id,
    stripe_session_id: session.id,
    estado: "pendiente",
    importe,
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({ url: session.url });
}
