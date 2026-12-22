'use client';

import React, { useEffect, useState } from 'react';
import { ArrowUpCircle, FastForward, RotateCcw } from 'lucide-react';
import type { Team } from '@/lib/types';
import { useLeague } from '@/hooks/useLeague';
import { STORAGE } from '@/lib/season';
import { buildBracket, RIVAL, simulateBracket, type Picks, type Stage, type Tie } from '@/lib/reducido';

interface Props {
    A: Team[];
    B: Team[];
    /** false mientras queden partidos de la fase regular */
    isFinal: boolean;
}

/** Final, Reducido y promociones de la Primera Nacional y la B Metro. */
export const PlayoffBracket: React.FC<Props> = ({ A, B, isFinal }) => {
    const { league } = useLeague();
    const storageKey = STORAGE.reducido(league);
    const [picks, setPicks] = useState<Picks>({});

    useEffect(() => {
        try { setPicks(JSON.parse(localStorage.getItem(storageKey) ?? '{}')); } catch { /* sin almacenamiento */ }
    }, [storageKey]);

    const save = (next: Picks) => {
        setPicks(next);
        try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* sin almacenamiento */ }
    };

    const { final, reducido, promotions, promoted } = buildBracket(league, A, B, picks);
    const teamOf = (id: string | null) => [...A, ...B].find(t => t.id === id);
    const place = (id: string) => {
        const a = A.findIndex(t => t.id === id), b = B.findIndex(t => t.id === id);
        return B.length ? (a >= 0 ? `${a + 1}° Zona A` : `${b + 1}° Zona B`) : `${a + 1}°`;
    };
    const rivalName = league === 'nacional-b' ? 'Rival de la B Metro o del Federal A' : 'Rival de la Primera C';

    const slot = (t: Tie, id: string | null) => {
        const team = teamOf(id);
        const won = !!id && t.winner === id;
        return (
            <button key={id ?? 'x'} type="button" disabled={!t.first || !t.second} aria-pressed={won}
                onClick={() => id && save({ ...picks, [t.key]: id })}
                className="p-2 rounded-lg border flex items-center gap-2 text-left w-full min-h-[48px] theme-fade"
                style={{
                    background: won ? 'var(--accent-dim)' : 'var(--surface-2)',
                    borderColor: won ? 'var(--accent)' : 'var(--border-strong)',
                }}>
                {team && <img src={team.logo} alt="" className="w-6 h-6 object-contain shrink-0" />}
                {id ? (
                    <span className="flex flex-col leading-tight min-w-0">
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{team ? place(id) : 'A definir'}</span>
                        <span className="font-bold text-sm" style={{ color: won ? 'var(--accent)' : 'var(--text)' }}>
                            {team?.name ?? rivalName}{won && <span className="sr-only"> (gana la serie)</span>}
                        </span>
                    </span>
                ) : <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>A definir</span>}
            </button>
        );
    };

    const ties = (stage: Stage) => stage.ties.map((t, i) => (
        <div key={i} role="group" aria-label={`${stage.name}, cruce ${i + 1}`} className="flex flex-col gap-1">
            {t.first ? [slot(t, t.first), slot(t, t.second)] : (
                <>
                    <div className="p-2 rounded-lg border min-h-[48px] flex items-center text-xs italic" style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}>A definir</div>
                    <div className="p-2 rounded-lg border min-h-[48px] flex items-center text-xs italic" style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}>A definir</div>
                </>
            )}
        </div>
    ));

    const heading = (title: string, rule: string) => (
        <div className="mb-3">
            <h3 className="font-black text-sm uppercase tracking-wide" style={{ color: 'var(--text)' }}>{title}</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{rule}</p>
        </div>
    );

    return (
        <div className="space-y-4">
            <div className="card theme-fade p-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {isFinal
                        ? 'Tocá un equipo para hacerlo ganar la serie.'
                        : 'Cruces provisorios: faltan partidos de la fase regular.'}
                    {' '}El Reducido usa el formato de 2026, porque el reglamento 2027 todavía no se publicó.
                </p>
                <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => save(simulateBracket(league, A, B, picks))} className="btn-outline"><FastForward size={14} aria-hidden /> Simular llaves</button>
                    <button type="button" onClick={() => save({})} className="btn-outline"><RotateCcw size={14} aria-hidden /> Limpiar</button>
                </div>
            </div>

            <div className="card theme-fade p-4" role="status">
                <h3 className="font-black text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
                    <ArrowUpCircle size={18} aria-hidden style={{ color: 'var(--gold)' }} /> Ascensos
                </h3>
                <ul className="grid sm:grid-cols-2 gap-3">
                    {promoted.map((id, i) => {
                        const team = teamOf(id);
                        return (
                            <li key={i} className="flex items-center gap-3">
                                {team && <img src={team.logo} alt="" className="w-9 h-9 object-contain" />}
                                <div>
                                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{i ? 'Por el Reducido' : final ? 'Por la final' : 'Directo, primero de la tabla'}</p>
                                    <p className="font-bold text-base">{team?.name ?? 'A definir'}</p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {final && (
                <section className="card theme-fade p-4">
                    {heading(final.name, final.rule)}
                    <div className="max-w-sm">{ties(final)}</div>
                </section>
            )}

            <section className="card theme-fade p-4" aria-label="Reducido">
                {heading('Reducido por el segundo ascenso', 'Los cruces se reordenan en cada ronda: el mejor ubicado contra el peor.')}
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-flow-col xl:auto-cols-fr xl:grid-cols-none">
                    {reducido.map(stage => (
                        <div key={stage.id}>
                            <h4 className="font-bold text-sm">{stage.name}</h4>
                            <p className="text-xs mb-3 mt-0.5" style={{ color: 'var(--text-muted)' }}>{stage.rule}</p>
                            <div className="flex flex-col gap-3">{ties(stage)}</div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="card theme-fade p-4">
                {heading(promotions.name, promotions.rule)}
                <div className="grid gap-4 sm:grid-cols-2">{ties(promotions)}</div>
                <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
                    {league === 'nacional-b' && 'El rival depende de la afiliación de cada club y no está definido. '}
                    El simulador usa un rival supuesto.
                    {promotions.ties.map(t => t.winner && teamOf(t.first) && (
                        <strong key={t.key} style={{ color: 'var(--text)' }}> {teamOf(t.first)!.name} {t.winner === RIVAL ? 'desciende' : 'se mantiene'}.</strong>
                    ))}
                </p>
            </section>
        </div>
    );
};
