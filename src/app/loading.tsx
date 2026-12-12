export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 py-20">
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-2 border-slate-200" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-crimson-600" />
      </div>
      <p className="text-sm font-medium tracking-wide text-slate-600">
        Loading BSTTA Portal…
      </p>
    </div>
  );
}
