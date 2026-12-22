'use client';

import React from 'react';
import type { Team } from '@/lib/types';
import clsx from 'clsx';

interface PositionHistoryProps {
    teams: Team[];
    theme?: 'blue' | 'purple' | 'emerald';
}

export const PositionHistory: React.FC<PositionHistoryProps> = ({ teams, theme = 'blue' }) => {
    const [selectedTeam, setSelectedTeam] = React.useState<string>(teams[0]?.id);

    const team = teams.find(t => t.id === selectedTeam) || teams[0];
    if (!team) return null;

    const history = team.positionHistory;
    const maxRounds = history.length;
    const maxTeams = Math.max(teams.filter(t => t.zone === 'A').length, teams.filter(t => t.zone === 'B').length, 2);
    const ticks = [1, Math.round(maxTeams / 3), Math.round(maxTeams * 2 / 3), maxTeams];

    const accentBgMap = {
        blue: "bg-blue-600",
        emerald: "bg-emerald-600",
        purple: "bg-purple-600"
    };

    const accentBg = accentBgMap[theme] || accentBgMap.blue;

    return (
        <div className="p-4 bg-[var(--surface-2)] rounded-xl border border-[var(--border)]">
            <div className="flex flex-wrap gap-2 mb-6 max-h-40 overflow-y-auto p-2 bg-[var(--surface-2)] rounded-lg">
                {[...teams].sort((a, b) => a.name.localeCompare(b.name)).map(t => (
                    <button
                        key={t.id}
                        onClick={() => setSelectedTeam(t.id)}
                        className={clsx(
                            "px-2 py-1 rounded text-[11px] font-bold transition-all flex items-center gap-1",
                            selectedTeam === t.id
                                ? `${accentBg} text-white`
                                : "bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]"
                        )}
                    >
                        <img src={t.logo} alt="" className="w-3 h-3 object-contain" />
                        {t.shortName}
                    </button>
                ))}
            </div>

            <div className="relative h-64 w-full bg-[var(--surface-2)] rounded-lg border border-[var(--border)] p-4 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="text-[var(--text)] font-bold flex items-center gap-2">
                        <img src={team.logo} alt="" className="w-5 h-5" />
                        {team.name}
                    </h4>
                    <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-bold">Posición por Fecha</span>
                </div>

                <div className="flex-1 relative mt-2">
                    {/* Y-Axis Labels */}
                    <div className="absolute left-0 top-0 bottom-0 w-6 flex flex-col justify-between text-[11px] text-[var(--text-muted)] font-mono">
                        {ticks.map(t => <span key={t}>{t}</span>)}
                    </div>

                    {/* Chart Area */}
                    <div className="ml-8 mr-2 h-full relative border-l border-b border-[var(--border-strong)]">
                        {history.length === 0 ? (
                            <div className="absolute inset-0 flex items-center justify-center text-[var(--text-muted)] text-xs italic">
                                Aún no hay datos de fechas jugadas
                            </div>
                        ) : (
                            <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none" viewBox={`0 0 ${maxRounds - 1 || 1} ${maxTeams - 1}`}>
                                {/* Grid lines */}
                                {ticks.map(t => t - 1).map(pos => (
                                    <line
                                        key={pos}
                                        x1="0" y1={pos} x2={maxRounds - 1} y2={pos}
                                        stroke="white" strokeOpacity="0.05" strokeWidth="0.05"
                                    />
                                ))}

                                {/* The Line */}
                                <polyline
                                    fill="none"
                                    stroke={theme === 'blue' ? '#60a5fa' : theme === 'emerald' ? '#34d399' : '#a78bfa'}
                                    strokeWidth="0.1"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    points={history.map((pos, i) => `${i},${pos - 1}`).join(' ')}
                                />

                                {/* Points */}
                                {history.map((pos, i) => (
                                    <circle
                                        key={i}
                                        cx={i}
                                        cy={pos - 1}
                                        r="0.15"
                                        fill={theme === 'blue' ? '#3b82f6' : theme === 'emerald' ? '#10b981' : '#8b5cf6'}
                                        tabIndex={0}
                                        className="focus:outline-none hover:r-[0.25] transition-all cursor-crosshair"
                                    />
                                ))}
                            </svg>
                        )}
                    </div>

                    {/* X-Axis Labels */}
                    <div className="ml-8 mr-2 flex justify-between text-[11px] text-[var(--text-muted)] font-mono mt-1">
                        <span>F1</span>
                        {history.length > 2 && <span>F{Math.ceil(history.length / 2)}</span>}
                        {history.length > 0 && <span>F{history.length}</span>}
                    </div>
                </div>
            </div>
        </div>
    );
};

