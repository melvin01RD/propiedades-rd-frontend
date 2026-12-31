"use client";

import { deleteAlertAction } from "@/actions/alerts";

export default function DeleteAlertButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={deleteAlertAction}
      onSubmit={(event) => {
        if (!window.confirm(`¿Eliminar la alerta «${name}»?`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" aria-label={`Eliminar la alerta ${name}`} className="py-1 text-text-secondary hover:text-red-700">
        Eliminar
      </button>
    </form>
  );
}
