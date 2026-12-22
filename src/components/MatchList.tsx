'use client';

import React, { useState, useMemo } from 'react';
import type { Match, Team } from '@/lib/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { roundNote, SEASON } from '@/lib/season';
import { useLeague } from '@/hooks/useLeague';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
/** '2027-01-24' → '24 ene' (sin pasar por Date, para no correr el día por zona horaria) */
const formatDay = (iso?: string) => {
    if (!iso) return null;
    const [, m, d] = iso.slice(0, 10).split('-').map(Number);
    return `${d} ${MONTHS[m - 1]}`;
};

/** Horario confirmado, en hora de Argentina: '24 ene 17:00' */
const formatKickoff = (iso: string) => {
    const d = new Date(new Date(iso).getTime() - 3 * 3_600_000).toISOString();
    return `${formatDay(d)} ${d.slice(11, 16)}`;
};

interface MatchListProps {
    matches: Match[];
    teams: Team[];
    onUpdate?: (matchId: string, homeScore: number, awayScore: number) => void;
    onSimulate?: (matchId: string) => void;
    onSimulateRest?: () => void;
    initialRound?: number;
    onRoundChange?: (round: number) => void;
    theme?: 'blue' | 'purple';
}

export const MatchList: React.FC<MatchListProps> = ({
    matches, teams, onUpdate, onSimulate, theme = 'blue', initialRound = 1, onRoundChange
}) => {
    const { league } = useLeague();
    const [viewRound, setViewRound] = useState(initialRound);

    React.useEffect(() => {
        setViewRound(initialRound);
    }, [initialRound]);

    const getTeam = (id: string) => teams.find(t => t.id === id);
    const maxRound = useMemo(() => Math.max(...matches.map(m => m.round), 1), [matches]);
    const currentMatches = useMemo(() =>
        matches.filter(m => m.round === viewRound).sort((a, b) => parseInt(a.id) - parseInt(b.id)),
        [matches, viewRound]
    );

    // Con datos oficiales de la fecha, la aclaración deja de hacer falta
    const note = currentMatches.some(m => m.isReal || m.kickoff) ? null : roundNote(league, viewRound);

    // B Metro: con 23 equipos, uno queda libre por fecha
    const resting = league === 'b-metro'
        ? teams.find(t => !currentMatches.some(m => m.homeTeamId === t.id || m.awayTeamId === t.id))
        : undefined;

    const nextRound = () => { const nr = Math.min(viewRound + 1, maxRound); setViewRound(nr); onRoundChange?.(nr); };
    const prevRound = () => { const pr = Math.max(viewRound - 1, 1); setViewRound(pr); onRoundChange?.(pr); };

    const isBlue = theme === 'blue';
    const accentHex = isBlue ? 'var(--accent)' : 'var(--purple)';
    const headerGradient = isBlue
        ? 'linear-gradient(135deg, #0D2240 0%, #1C3A5C 100%)'
        : 'linear-gradient(135deg, #2D1458 0%, #3B1873 100%)';

    const winnerStyle = { color: accentHex, fontWeight: 800 };
    const normalStyle = { color: 'var(--text)' };

    return (
        <div className="card theme-fade overflow-hidden max-w-3xl mx-auto">
            {/* Header */}
            <div style={{ background: headerGradient, borderBottom: '1px solid rgba(255,255,255,0.07)' }}
                className="px-4 py-3 flex items-center justify-between">
                <button
                    onClick={prevRound}
                    aria-label="Fecha anterior"
                    disabled={viewRound === 1}
                    className="p-1.5 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-20"
                    style={{ color: 'white' }}
                >
                    <ChevronLeft size={20} />
                </button>

                <div className="text-center">
                    <p className="text-[11px] uppercase tracking-widest font-semibold text-white/80">
                        {league !== 'primera' ? 'Torneo' : matches[0]?.tournament === 'clausura' ? 'Clausura' : 'Apertura'} {SEASON}
                    </p>
                    <h2 className="text-lg font-black text-white tracking-wide">Fecha {viewRound}</h2>
                    {currentMatches[0]?.date && (
                        <p className="text-xs text-white/80">Fin de semana del {formatDay(currentMatches[0].date)}</p>
                    )}
                </div>

                <button
                    onClick={nextRound}
                    aria-label="Fecha siguiente"
                    disabled={viewRound === maxRound}
                    className="p-1.5 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-20"
                    style={{ color: 'white' }}
                >
                    <ChevronRight size={20} />
                </button>
            </div>

            {note && (
                <p className="px-4 py-2 text-xs" style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>
                    {note}
                </p>
            )}

            {resting && currentMatches.length > 0 && (
                <p className="px-4 py-2 text-xs" style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>
                    Libre: {resting.name}
                </p>
            )}

            {/* Match List */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={viewRound}
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.18 }}
                >
                    {currentMatches.map((match, idx) => {
                        const home = getTeam(match.homeTeamId);
                        const away = getTeam(match.awayTeamId);
                        if (!home || !away) return null;

                        const homeWon = match.isPlayed && match.homeScore! > match.awayScore!;
                        const awayWon = match.isPlayed && match.awayScore! > match.homeScore!;

                        return (
                            <div
                                key={match.id}
                                className="group relative"
                                style={{
                                    borderBottom: idx < currentMatches.length - 1 ? '1px solid var(--border)' : 'none',
                                    background: match.isPlayed ? 'var(--surface)' : 'var(--surface-2)'
                                }}
                            >
                                <div className="grid items-center gap-2 px-3 py-2.5 md:px-4 md:py-3"
                                    style={{ gridTemplateColumns: '64px 1fr auto 1fr' }}>

                                    {/* Time / Status */}
                                    <div className="text-center">
                                        {match.isPlayed ? (
                                            <span className="text-[11px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded"
                                                style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                                                {match.isReal ? 'Final' : 'Simul.'}
                                            </span>
                                        ) : (
                                            <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>{match.kickoff ? formatKickoff(match.kickoff) : formatDay(match.date) ?? '-'}</span>
                                        )}
                                        {match.isProvisional && (
                                            <span className="block mt-1 text-[11px] font-bold" style={{ color: 'var(--gold)' }}>A confirmar</span>
                                        )}
                                        {match.isClasico && (
                                            <span className="block mt-1 text-[11px] font-bold" style={{ color: 'var(--gold)' }}>Clásico</span>
                                        )}
                                    </div>

                                    {/* Home */}
                                    <div className="flex items-center justify-end gap-2 text-right min-w-0">
                                        <span className="font-semibold text-xs md:text-sm leading-tight truncate"
                                            style={homeWon ? winnerStyle : normalStyle}>
                                            <span className="md:hidden xl:inline" title={home.name}>{home.shortName}</span>
                                            <span className="hidden md:inline xl:hidden">{home.name}</span>
                                        </span>
                                        <img src={home.logo} alt={home.shortName} className="w-7 h-7 md:w-8 md:h-8 object-contain flex-shrink-0" />
                                    </div>

                                    {/* Score */}
                                    <div className="flex items-center gap-1 min-w-[72px] justify-center">
                                        <input
                                            type="number" min="0" readOnly={match.isReal}
                                            className={clsx(
                                                'w-8 h-8 text-center font-bold rounded-lg text-sm border outline-none transition-all theme-fade',
                                                match.isPlayed ? 'font-black' : ''
                                            )}
                                            style={{
                                                background: 'var(--surface-3)',
                                                borderColor: match.isPlayed ? 'var(--border-strong)' : 'var(--border)',
                                                color: match.isPlayed ? 'var(--accent)' : 'var(--text-faint)',
                                            }}
                                            aria-label={`Goles de ${home.name}`}
                                            value={match.homeScore ?? ''}
                                            onChange={(e) => onUpdate?.(match.id, parseInt(e.target.value) || 0, match.awayScore || 0)}
                                            placeholder="-"
                                        />
                                        <span className="text-xs font-bold" style={{ color: 'var(--text-faint)' }}>:</span>
                                        <input
                                            type="number" min="0" readOnly={match.isReal}
                                            className={clsx(
                                                'w-8 h-8 text-center font-bold rounded-lg text-sm border outline-none transition-all theme-fade',
                                                match.isPlayed ? 'font-black' : ''
                                            )}
                                            style={{
                                                background: 'var(--surface-3)',
                                                borderColor: match.isPlayed ? 'var(--border-strong)' : 'var(--border)',
                                                color: match.isPlayed ? 'var(--accent)' : 'var(--text-faint)',
                                            }}
                                            aria-label={`Goles de ${away.name}`}
                                            value={match.awayScore ?? ''}
                                            onChange={(e) => onUpdate?.(match.id, match.homeScore || 0, parseInt(e.target.value) || 0)}
                                            placeholder="-"
                                        />
                                        {/* Quick sim button */}
                                        {!match.isPlayed && onSimulate && (
                                            <button
                                                onClick={() => onSimulate(match.id)}
                                                title="Simular"
                                                aria-label={`Simular ${home.name} contra ${away.name}`}
                                                className="absolute right-1 opacity-60 group-hover:opacity-100 focus:opacity-100 transition-opacity text-xs font-bold px-2 py-1 rounded-md"
                                                style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}
                                            >
                                                ▶
                                            </button>
                                        )}
                                    </div>

                                    {/* Away */}
                                    <div className="flex items-center justify-start gap-2 text-left min-w-0">
                                        <img src={away.logo} alt={away.shortName} className="w-7 h-7 md:w-8 md:h-8 object-contain flex-shrink-0" />
                                        <span className="font-semibold text-xs md:text-sm leading-tight truncate"
                                            style={awayWon ? winnerStyle : normalStyle}>
                                            <span className="md:hidden xl:inline" title={away.name}>{away.shortName}</span>
                                            <span className="hidden md:inline xl:hidden">{away.name}</span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {currentMatches.length === 0 && (
                        <div className="py-12 text-center" style={{ color: 'var(--text-faint)' }}>
                            No hay partidos en esta fecha.
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

