'use client';

import React from 'react';
import type { Team } from '@/lib/types';
import { FastForward, RotateCcw, Trophy } from 'lucide-react';
import { useKnockout, type Pair } from '@/hooks/useKnockout';
import { getRating, sampleKnockout } from '@/lib/strength';
import { PLAYOFF_SEEDS, SEASON, STORAGE } from '@/lib/season';

interface Props {
    /** Los 16 clasificados, en orden de tabla */
    teams: Team[];
    tournament: 'apertura' | 'clausura';
    /** false mientras queden partidos de la fase regular */
    isFinal: boolean;
}

const ROUND_NAMES = ['Octavos', 'Cuartos', 'Semifinales', 'Final'];

export const seedPairs = (teams: Team[]): Pair[] =>
    PLAYOFF_SEEDS.map(([a, b]) => [teams[a - 1]?.id ?? null, teams[b - 1]?.id ?? null]);

export const PrimeraBracket: React.FC<Props> = ({ teams, tournament, isFinal }) => {
    const seedOf = (id: string) => teams.findIndex(t => t.id === id) + 1;
    const ratingOf = (id: string) => { const t = teams.find(x => x.id === id); return (t && getRating(t)) ?? 1; };
    // Octavos y cuartos: local el mejor ubicado. Semifinales y final: cancha neutral.
    const firstWins = (a: string, b: string, round: number) => seedOf(a) < seedOf(b)
        ? sampleKnockout(ratingOf(a), ratingOf(b), round >= 2)
        : !sampleKnockout(ratingOf(b), ratingOf(a), round >= 2);
    const { rounds, winners, champion, pick, simulate, reset } = useKnockout(STORAGE[tournament], seedPairs(teams), firstWins);
    const championTeam = teams.find(t => t.id === champion);

    return (
        <div className="space-y-4">
            <div className="card theme-fade p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs space-y-1" style={{ color: 'var(--text-muted)' }}>
                    <p>
                        <strong style={{ color: 'var(--text)' }}>16 clasificados, cruces por posición (1° vs. 16°).</strong>{' '}
                        Octavos y cuartos en cancha del mejor ubicado; semifinales y final en cancha neutral.
                    </p>
                    <p>
                        {isFinal
                            ? 'Tocá un equipo para hacerlo avanzar.'
                            : 'Cruces provisorios: faltan partidos de la fase regular y la llave se reinicia si cambian.'}
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => simulate()} className="btn-outline"><FastForward size={14} aria-hidden /> Simular playoffs</button>
                    <button onClick={reset} className="btn-outline"><RotateCcw size={14} aria-hidden /> Limpiar</button>
                </div>
            </div>

            {championTeam && (
                <div className="card theme-fade p-5 flex items-center justify-center gap-4" role="status">
                    <Trophy style={{ color: 'var(--gold)' }} size={36} aria-hidden />
                    <img src={championTeam.logo} alt="" className="w-12 h-12 object-contain" />
                    <div>
                        <p className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--gold)' }}>
                            Campeón {tournament === 'apertura' ? 'Apertura' : 'Clausura'} {SEASON}
                        </p>
                        <p className="text-2xl font-black" style={{ color: 'var(--text)' }}>{championTeam.name}</p>
                    </div>
                </div>
            )}

            <div className="overflow-x-auto pb-2" tabIndex={0} role="region" aria-label="Llave de playoffs">
                <div className="flex gap-6 min-w-[900px]">
                    {rounds.map((round, r) => (
                        <section key={r} className="flex-1 flex flex-col" aria-label={ROUND_NAMES[r]}>
                            <h3 className="text-center font-black text-xs uppercase mb-3 tracking-widest"
                                style={{ color: r === 3 ? 'var(--gold)' : 'var(--text-muted)' }}>{ROUND_NAMES[r]}</h3>
                            <div className="flex-1 flex flex-col justify-around gap-3">
                                {round.map((pair, i) => {
                                    // Local = mejor ubicado
                                    const ordered = pair[0] && pair[1] ? [...pair].sort((a, b) => seedOf(a!) - seedOf(b!)) : pair;
                                    const ready = !!pair[0] && !!pair[1];
                                    return (
                                        <div key={i} className="flex flex-col gap-1">
                                            {ordered.map((id, s) => {
                                                const team = teams.find(t => t.id === id);
                                                const won = !!id && winners[r][i] === id;
                                                return (
                                                    <button key={s} type="button" disabled={!ready} aria-pressed={won}
                                                        onClick={() => id && pick(r, i, id)}
                                                        className="p-2 rounded-lg border flex items-center gap-2 text-left w-full min-h-[44px] theme-fade"
                                                        style={{
                                                            background: won ? 'var(--accent-dim)' : 'var(--surface-2)',
                                                            borderColor: won ? 'var(--accent)' : 'var(--border-strong)',
                                                        }}>
                                                        {team ? (
                                                            <>
                                                                <img src={team.logo} alt="" className="w-6 h-6 object-contain shrink-0" />
                                                                <span className="flex flex-col leading-tight min-w-0">
                                                                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                                                                        {seedOf(team.id)}° · {r >= 2 ? 'Neutral' : s === 0 ? 'Local' : 'Visitante'}
                                                                    </span>
                                                                    <span className="font-bold text-sm truncate" style={{ color: won ? 'var(--accent)' : 'var(--text)' }}>
                                                                        {team.name}{won && <span className="sr-only"> (avanza)</span>}
                                                                    </span>
                                                                </span>
                                                            </>
                                                        ) : <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>A definir</span>}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            </div>
        </div>
    );
};
