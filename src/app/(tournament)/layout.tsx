'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Trophy, ArrowRightLeft, ArrowRight, ArrowRightCircle } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useLeague } from '@/components/providers/LeagueProvider';

const NAV_ITEMS = [
    { id: 'equipos', path: '/equipos', label: 'Equipos', color: '#64748B' },
    { id: 'apertura', path: '/apertura', label: 'Apertura', color: '#4FC3F7' },
    { id: 'clausura', path: '/clausura', label: 'Clausura', color: '#C084FC' },
    { id: 'copa', path: '/copa-argentina', label: 'Copa Argentina', color: '#34D399' },
    { id: 'annual', path: '/annual', label: 'Anual', color: '#FBBF24', icon: <Trophy size={13} /> },
    { id: 'promedios', path: '/promedios', label: 'Promedios', color: '#F87171', icon: <ArrowRightLeft size={13} /> },
];

export default function TournamentLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();

    const { league, setLeague } = useLeague();
    
    const configs = {
        'primera': {
            title: 'Liga Profesional 2027',
            subtitle: 'Primera División de Argentina',
            theme: 'linear-gradient(90deg, #4FC3F7 0%, #007ACC 50%, #C084FC 100%)',
            iconColor: 'var(--accent)',
            nextLeague: 'nacional-b',
            nextLabel: 'Nacional B',
            navFilter: (items: typeof NAV_ITEMS) => items
        },
        'nacional-b': {
            title: 'Primera Nacional 2027',
            subtitle: 'Segunda División de Argentina',
            theme: 'linear-gradient(90deg, #34d399 0%, #059669 50%, #10b981 100%)',
            iconColor: '#10b981',
            nextLeague: 'b-metro',
            nextLabel: 'B Metropolitana',
            navFilter: (items: typeof NAV_ITEMS) => items.filter(i => i.id !== 'clausura' && i.id !== 'copa' && i.id !== 'annual' && i.id !== 'promedios').map(i => i.id === 'apertura' ? { ...i, label: 'Torneo Anual' } : i)
        },
        'b-metro': {
            title: 'B Metropolitana 2026',
            subtitle: 'Tercera División de Argentina',
            theme: 'linear-gradient(90deg, #FBBF24 0%, #D97706 50%, #B45309 100%)',
            iconColor: '#FBBF24',
            nextLeague: 'primera',
            nextLabel: 'Primera División',
            navFilter: (items: typeof NAV_ITEMS) => items.filter(i => i.id !== 'clausura' && i.id !== 'copa' && i.id !== 'annual' && i.id !== 'promedios').map(i => i.id === 'apertura' ? { ...i, label: 'Torneo Anual' } : i)
        }
    };

    const c = configs[league as keyof typeof configs] || configs['primera'];
    const activeNavItems = c.navFilter(NAV_ITEMS);

    // Determine active main view from path
    const currentView = activeNavItems.find(item =>
        pathname === item.path || pathname.startsWith(item.path + '/')
    )?.id || 'apertura';

    return (
        <div className="min-h-screen font-sans theme-fade" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
            {/* Top stripe */}
            <div className="h-1 w-full" style={{ background: c.theme }} />

            <header className="max-w-7xl mx-auto px-3 md:px-6 py-3 md:py-4 flex flex-wrap items-center justify-between gap-3">
                {/* Logo */}
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl shadow-lg flex-shrink-0"
                        style={{ background: 'var(--accent-dim)', border: '1px solid var(--border-strong)' }}>
                        <Trophy style={{ color: c.iconColor }} size={22} />
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-lg md:text-2xl font-black tracking-tight uppercase leading-tight"
                            style={{ color: 'var(--text)' }}>
                            {c.title}
                        </h1>
                        <span className="text-xs md:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                            {c.subtitle}
                        </span>
                    </div>
                    {/* League Switcher */}
                    <button 
                        onClick={() => {
                            setLeague(c.nextLeague as any);
                            // Clausura, Copa, Anual y Promedios solo existen en Primera
                            if (!['/apertura', '/equipos'].includes(pathname)) router.push('/apertura');
                        }}
                        className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all border hover:scale-105"
                        style={{ 
                            background: 'var(--surface-2)', 
                            borderColor: 'var(--border)', 
                            color: 'var(--text)' 
                        }}>
                        <ArrowRightCircle size={14} style={{ color: c.iconColor }}/>
                        Cambiar a {c.nextLabel}
                    </button>
                </div>

                <ThemeToggle />

                {/* Main nav */}
                <nav className="flex flex-wrap p-1 gap-1 rounded-xl border theme-fade"
                    style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                    {activeNavItems.map(({ id, path, label, color, icon }) => {
                        const active = currentView === id;
                        return (
                            <button key={id}
                                onClick={() => router.push(path)}
                                aria-current={active ? 'page' : undefined}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all"
                                style={active
                                    ? { background: color, color: id === 'equipos' ? 'white' : '#0A1A2F', boxShadow: `0 2px 10px ${color}40` }
                                    : { color: 'var(--text-muted)' }
                                }>
                                {icon}{label}
                            </button>
                        );
                    })}
                </nav>
            </header>

            <main className="max-w-7xl mx-auto px-3 md:px-6 pb-10">
                {children}
            </main>
        </div>
    );
}
