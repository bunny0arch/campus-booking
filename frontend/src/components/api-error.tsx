export function ApiError({ message }: { message: string }) {
  return (
    <div role="alert" aria-live="polite" className="rounded-xl border border-terracotta/30 bg-terracotta/5 px-5 py-4 text-sm text-terracotta-900">
      <p className="font-semibold">Couldn’t load this information</p>
      <p className="mt-1">{message}</p>
    </div>
  );
}
