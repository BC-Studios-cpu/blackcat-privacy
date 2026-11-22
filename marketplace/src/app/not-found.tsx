import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <h1 className="text-2xl font-semibold">Seite nicht gefunden</h1>
      <Link href="/" className="btn-primary mt-6">Zur Startseite</Link>
    </div>
  );
}
