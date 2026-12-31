import type { Metadata } from "next";
import Link from "next/link";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Recuperar contraseña | PropiedadesRD" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="font-serif text-3xl text-brand-950">Recuperar contraseña</h1>
      <p className="mt-1 mb-6 text-sm text-text-secondary">
        Escribe el correo de tu cuenta y te enviaremos un enlace para cambiarla.
      </p>
      <ForgotPasswordForm />
      <p className="mt-6 text-sm text-center">
        <Link href="/login" className="font-medium text-primary hover:text-primary-dark">Volver a iniciar sesión</Link>
      </p>
    </>
  );
}
