import { requireUser } from "@/lib/auth";
import { updateProfile } from "@/app/actions";

export const metadata = { title: "Einstellungen" };

export default async function SettingsPage() {
  const user = await requireUser("/settings");
  return (
    <div className="container-page max-w-xl py-8">
      <h1 className="mb-6 text-2xl font-semibold">Profil bearbeiten</h1>
      <form action={updateProfile} className="card space-y-4 p-6">
        <div><label className="label">Benutzername</label><input name="name" defaultValue={user.name} required className="input" /></div>
        <div><label className="label">Stadt</label><input name="city" defaultValue={user.city ?? ""} className="input" /></div>
        <div><label className="label">Über mich</label><textarea name="bio" defaultValue={user.bio ?? ""} rows={4} className="input" /></div>
        <div className="text-sm text-neutral-500">E-Mail: {user.email}</div>
        <button className="btn-primary">Speichern</button>
      </form>
    </div>
  );
}
