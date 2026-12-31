export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-surface min-h-[calc(100vh-4rem)] flex items-start sm:items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white border border-brand-100 rounded-2xl p-6 sm:p-8">
        {children}
      </div>
    </main>
  );
}
