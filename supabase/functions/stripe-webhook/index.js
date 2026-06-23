import Stripe from "https://esm.sh/stripe@22.2.3?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.108.2";

function getRequiredEnv(name) {
  const value = Deno.env.get(name);

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

const stripe = new Stripe(getRequiredEnv("STRIPE_SECRET_KEY"), {
  httpClient: Stripe.createFetchHttpClient(),
});
const cryptoProvider = Stripe.createSubtleCryptoProvider();
const supabaseAdmin = createClient(
  getRequiredEnv("SUPABASE_URL"),
  getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

Deno.serve(async (request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const body = await request.text();
  const signature = request.headers.get("Stripe-Signature");
  const webhookSecret = getRequiredEnv("STRIPE_WEBHOOK_SECRET");

  if (!signature) {
    return new Response("Missing Stripe-Signature header", { status: 400 });
  }

  let event;

  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      webhookSecret,
      undefined,
      cryptoProvider,
    );
  } catch (error) {
    console.error("Invalid Stripe webhook signature", error);
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const { error } = await supabaseAdmin
      .from("pedidos")
      .update({ estado: "completado" })
      .eq("stripe_session_id", session.id);

    if (error) {
      console.error("Could not update pedido", error);
      return new Response("Could not update pedido", { status: 500 });
    }
  }

  return new Response("OK", { status: 200 });
});
