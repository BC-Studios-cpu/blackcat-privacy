import { RegisterForm } from "@/components/AuthForms";

export const metadata = { title: "Registrieren" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/" } = await searchParams;
  return (
    <div className="container-page flex justify-center py-12">
      <div className="card w-full max-w-sm p-6">
        <h1 className="mb-6 text-center text-xl font-semibold">Konto erstellen</h1>
        <RegisterForm next={next} />
      </div>
    </div>
  );
}
