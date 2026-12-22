'use client';

import React, { useState } from 'react';
import { FastForward, RotateCcw, Trophy } from 'lucide-react';
import { COPA_PAIRS, COPA_TEAMS } from '@/lib/data/copa-argentina';
import { useKnockout } from '@/hooks/useKnockout';
import { STORAGE } from '@/lib/season';
import { TEAMS } from '@/lib/data/primera/teams';
import { getRating, LOWER_DIVISION, sampleKnockout } from '@/lib/strength';

const ratingOf = (id: string) => { const t = TEAMS.find(x => x.id === id); return (t && getRating(t)) ?? LOWER_DIVISION; };
const firstWins = (a: string, b: string) => sampleKnockout(ratingOf(a), ratingOf(b), true);

const ROUNDS = ['32avos', '16avos', 'Octavos', 'Cuartos', 'Semifinales', 'Final'];

const Crest: React.FC<{ name: string; logo?: string }> = ({ name, logo }) => logo
    ? <img src={logo} alt="" className="w-7 h-7 object-contain shrink-0" />
    : (
        <span aria-hidden className="w-7 h-7 rounded-full shrink-0 inline-flex items-center justify-center text-[11px] font-black border"
            style={{ background: 'var(--surface-3)', borderColor: 'var(--border-strong)', color: 'var(--text)' }}>
            {name.replace(/\(.*\)/, '').split(' ').filter(w => /^[A-ZÁÉÍÓÚÑ]/.test(w)).slice(0, 2).map(w => w[0]).join('')}
        </span>
    );

export const CopaArgentina: React.FC = () => {
    const { rounds, winners, champion, pick, simulate, reset } = useKnockout(STORAGE.copa, COPA_PAIRS, firstWins);
    const [view, setView] = useState(0);
    const round = rounds[view];
    const half = round.length / 2;
    const groups = round.length === 1
        ? [{ title: 'Final', from: 0, items: round }]
        : [{ title: 'Llave 1', from: 0, items: round.slice(0, half) }, { title: 'Llave 2', from: half, items: round.slice(half) }];

    return (
        <div className="space-y-4">
            <div className="card theme-fade p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs space-y-1" style={{ color: 'var(--text-muted)' }}>
                    <h2 className="text-base font-black" style={{ color: 'var(--text)' }}>Copa Argentina 2027</h2>
                    <p>64 equipos, partido único en cancha neutral. Si hay empate, van directo a penales.</p>
                    <p>Tocá un equipo para hacerlo avanzar o simulá la ronda. Fechas y sedes a confirmar.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button onClick={() => simulate(view)} className="btn-outline"><FastForward size={14} aria-hidden /> Simular {ROUNDS[view].toLowerCase()}</button>
                    <button onClick={() => simulate()} className="btn-outline"><FastForward size={14} aria-hidden /> Simular toda la copa</button>
                    <button onClick={reset} className="btn-outline"><RotateCcw size={14} aria-hidden /> Reiniciar</button>
                </div>
            </div>

            {champion && (
                <div className="card theme-fade p-5 flex items-center justify-center gap-4" role="status">
                    <Trophy style={{ color: 'var(--gold)' }} size={36} aria-hidden />
                    <div>
                        <p className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--gold)' }}>Campeón Copa Argentina 2027</p>
                        <p className="text-2xl font-black" style={{ color: 'var(--text)' }}>{COPA_TEAMS[champion].name}</p>
                    </div>
                </div>
            )}

            <div className="flex flex-wrap gap-1 p-1 rounded-xl border theme-fade" role="group" aria-label="Ronda"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                {ROUNDS.map((name, r) => (
                    <button key={name} onClick={() => setView(r)} aria-pressed={view === r}
                        className="px-3 py-2 rounded-lg text-xs font-bold"
                        style={view === r ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { color: 'var(--text-muted)' }}>
                        {name} <span className="font-normal">{winners[r].filter(Boolean).length}/{winners[r].length}</span>
                    </button>
                ))}
            </div>

            <div className={groups.length > 1 ? 'grid grid-cols-1 lg:grid-cols-2 gap-6' : 'max-w-xl mx-auto'}>
                {groups.map(g => (
                    <section key={g.title} className="space-y-2" aria-label={g.title}>
                        <h3 className="font-black text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>{g.title}</h3>
                        {g.items.map((pair, k) => {
                            const i = g.from + k;
                            const ready = !!pair[0] && !!pair[1];
                            return (
                                <div key={i} className="grid grid-cols-2 gap-1">
                                    {pair.map((id, s) => {
                                        const team = id ? COPA_TEAMS[id] : null;
                                        const won = !!id && winners[view][i] === id;
                                        return (
                                            <button key={s} type="button" disabled={!ready} aria-pressed={won}
                                                onClick={() => id && pick(view, i, id)}
                                                className="p-2 rounded-lg border flex items-center gap-2 text-left min-h-[48px] min-w-0 theme-fade"
                                                style={{
                                                    background: won ? 'var(--accent-dim)' : 'var(--surface)',
                                                    borderColor: won ? 'var(--accent)' : 'var(--border-strong)',
                                                }}>
                                                {team ? (
                                                    <>
                                                        <Crest {...team} />
                                                        <span className="font-semibold text-xs md:text-sm leading-tight" style={{ color: won ? 'var(--accent)' : 'var(--text)' }}>
                                                            {team.name}{won && <span className="sr-only"> (avanza)</span>}
                                                        </span>
                                                    </>
                                                ) : <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>A definir</span>}
                                            </button>
                                        );
                                    })}
                                </div>
                            );
                        })}
                    </section>
                ))}
            </div>
        </div>
    );
};
