export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
      <div className="space-y-4 text-sm leading-relaxed text-neutral-700 [&_h2]:mt-6 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-neutral-900">
        {children}
      </div>
    </div>
  );
}

export function Todo({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-900">⚠️ {children}</div>;
}
