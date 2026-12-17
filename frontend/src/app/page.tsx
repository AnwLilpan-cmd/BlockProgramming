import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-slate-50 dark:bg-d-bg">
      <div className="max-w-2xl text-center space-y-6">
        <div className="inline-block px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-4">
          🎓 Final Project · Ilmu Komputer
        </div>
        <h1 className="text-6xl font-bold tracking-tight text-slate-900 dark:text-d-text">
          Block<span className="text-collect">Programming</span>
        </h1>
        <p className="text-xl text-slate-600 dark:text-d-muted">
          Zero syntax. Zero setup. Just <b>drag</b>, <b>connect</b>, <b>run</b>.
        </p>
        <p className="text-slate-500 dark:text-d-muted">
          Visual programming untuk siapa saja — tanpa perlu menghafal satu baris sintaks.
        </p>
        <Link
          href="/editor"
          className="inline-block mt-4 rounded-xl bg-slate-900 dark:bg-collect text-white px-8 py-4 text-lg font-semibold hover:bg-slate-800 dark:hover:bg-blue-600 transition"
        >
          Open Editor →
        </Link>
      </div>
    </main>
  );
}