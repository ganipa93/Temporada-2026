'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useLeague } from '@/hooks/useLeague';
import { LEAGUES, leagueConfig } from '@/lib/leagues';

export default function TournamentLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { league } = useLeague();
    const current = leagueConfig(league);
    const onTeams = pathname.endsWith('/equipos');

    return (
        <div className="min-h-screen font-sans theme-fade" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
            <a href="#contenido" className="skip-link">Ir al contenido</a>
            <div className="h-1 w-full" style={{ background: current.stripe }} />

            <header className="max-w-7xl mx-auto px-3 md:px-6 py-3 md:py-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-xl flex-shrink-0"
                            style={{ background: 'var(--accent-dim)', border: '1px solid var(--border-strong)' }}>
                            <Trophy style={{ color: 'var(--accent)' }} size={22} aria-hidden />
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-lg md:text-2xl font-black tracking-tight uppercase leading-tight">{current.title}</h1>
                            <p className="text-xs md:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>{current.subtitle}</p>
                        </div>
                    </div>
                    <ThemeToggle />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <nav aria-label="Categoría" className="tab-group">
                        {LEAGUES.map(l => (
                            <Link key={l.id} href={onTeams ? l.nav.at(-1)!.path : l.home} className="tab-link"
                                aria-current={l.id === league ? 'true' : undefined}>
                                {l.label}
                            </Link>
                        ))}
                    </nav>
                    <nav aria-label="Secciones" className="tab-group">
                        {current.nav.map(({ id, path, label }) => (
                            <Link key={id} href={path} className="tab-link" aria-current={pathname === path ? 'page' : undefined}>
                                {label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </header>

            <main id="contenido" tabIndex={-1} className="max-w-7xl mx-auto px-3 md:px-6 pb-10 outline-none">
                {children}
            </main>
        </div>
    );
}
