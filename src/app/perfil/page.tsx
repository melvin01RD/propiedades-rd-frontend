import type { Metadata } from "next";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ProfileForm from "@/components/profile/ProfileForm";
import { requireAuth } from "@/services/auth";
import { getMyProfile } from "@/services/profile";

export const metadata: Metadata = { title: "Mi perfil | PropiedadesRD" };

export default async function ProfilePage() {
  const user = await requireAuth();
  const isAdmin = user.role === "admin";
  const profile = isAdmin ? null : await getMyProfile(user.role);
  const failed = profile?.error && profile.status !== 404;

  return (
    <DashboardShell user={user} title="Mi perfil" subtitle="Así te verán quienes se interesen en tus propiedades.">
      {isAdmin || failed ? (
        <p className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-text-secondary">
          {isAdmin
            ? "Las cuentas de administrador no tienen perfil público."
            : `No se pudo cargar tu perfil. ${profile?.error?.message}`}
        </p>
      ) : (
        <ProfileForm email={user.email} isAgent={user.role === "agent"} profile={profile?.data ?? null} />
      )}
    </DashboardShell>
  );
}
