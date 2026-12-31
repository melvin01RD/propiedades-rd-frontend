"use client";

export default function ErrorPage() {
  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="font-serif text-3xl text-brand-950">No se pudo cargar la página</h1>
      <p className="mt-2 mb-6 text-sm text-text-secondary">
        Puede ser una falla momentánea. Espera unos segundos e inténtalo de nuevo.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors"
      >
        Reintentar
      </button>
    </main>
  );
}
