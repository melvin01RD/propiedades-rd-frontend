"use client";

import { useActionState } from "react";
import { resendVerificationAction } from "@/actions/account";

/** Aviso del panel hasta que se confirme el correo */
export default function VerifyEmailNotice({ email }: { email: string }) {
  const [state, action, pending] = useActionState(resendVerificationAction, {});
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl">
      <p role="status" className="min-w-0 break-words">
        {state.done ? (
          <>Te enviamos otro correo a <strong>{email}</strong>. Si no lo ves, revisa la carpeta de spam.</>
        ) : (
          state.error ?? <>Confirma tu correo para recibir alertas. Te enviamos un enlace a <strong>{email}</strong>.</>
        )}
      </p>
      {!state.done && (
        <form action={action}>
          <button type="submit" disabled={pending} className="font-medium underline disabled:opacity-60">
            {pending ? "Enviando…" : "Reenviar correo"}
          </button>
        </form>
      )}
    </div>
  );
}
