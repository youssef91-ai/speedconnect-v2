import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen grid-bg flex items-center justify-center px-4">
      <div className="text-center">
        <div className="font-display font-800 text-[10rem] leading-none text-transparent bg-gradient-to-b from-brand-blue/30 to-transparent bg-clip-text select-none">
          404
        </div>
        <h1 className="font-display font-700 text-3xl mb-3 -mt-6">Page Not Found</h1>
        <p className="text-[var(--text-secondary)] mb-8 max-w-sm mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/"
            className="px-6 py-3 rounded-xl font-display font-600 text-white text-sm"
            style={{ background: "linear-gradient(135deg, #3b82f6, #06b6d4)" }}
          >
            Run Speed Test
          </Link>
          <Link
            href="/tools"
            className="px-6 py-3 rounded-xl glass border border-white/10 font-display font-600 text-[var(--text-secondary)] hover:text-white text-sm transition-colors"
          >
            Browse Tools
          </Link>
        </div>
      </div>
    </div>
  );
}
