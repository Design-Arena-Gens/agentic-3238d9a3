import { AnimeGenerator } from '@/components/anime-generator';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 pb-24 pt-16 text-white">
      <div className="px-6 sm:px-10 lg:px-16">
        <AnimeGenerator />
      </div>
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.35),transparent_60%)]" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-[420px] bg-[radial-gradient(circle_at_bottom,rgba(168,85,247,0.3),transparent_60%)]" />
    </main>
  );
}
