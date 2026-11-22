import { LoginForm } from "@/components/AuthForms";

export const metadata = { title: "Einloggen" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/" } = await searchParams;
  return (
    <div className="container-page flex justify-center py-12">
      <div className="card w-full max-w-sm p-6">
        <h1 className="mb-6 text-center text-xl font-semibold">Einloggen</h1>
        <LoginForm next={next} />
      </div>
    </div>
  );
}
