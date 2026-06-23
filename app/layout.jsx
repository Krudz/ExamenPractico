import "./globals.css";

export const metadata = {
  title: "Pagos con Stripe",
  description: "Checkout con Stripe y pedidos en Supabase",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-950">
        {children}
      </body>
    </html>
  );
}
