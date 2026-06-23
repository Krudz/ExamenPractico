import AuthForm from "@/app/login/AuthForm";

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-6 py-16">
      <AuthForm redirectTo={params?.redirect || "/"} />
    </main>
  );
}
