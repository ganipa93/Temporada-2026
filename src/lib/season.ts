import type { Team } from '@/lib/types';

/** Primera (30) y B Metro (23) juegan en tabla única; la Primera Nacional, en dos zonas de 18. */
export const SEASON = 2027;
export const PLAYOFF_SPOTS = 16;

export type LeagueId = 'primera' | 'nacional-b' | 'b-metro';

/** Primera (desde 2027) y B Metro se juegan en una sola tabla. */
export const isSingleTable = (league: LeagueId) => league !== 'nacional-b';
/** En B Metro cuentan el ascenso directo (1°) y el Reducido (2° a 9°). */
export const playoffSpots = (league: LeagueId) => ({ primera: PLAYOFF_SPOTS, 'nacional-b': 8, 'b-metro': 9 })[league];

/** Aclaración sobre lo que no está publicado o confirmado de una fecha. */
export function roundNote(league: LeagueId, round: number): string | null {
    if (league !== 'nacional-b') return null;
    if (round === 7 || round === 25) return 'Fecha interzonal. La localía todavía no se publicó: puede cambiar.';
    if (round === 18 || round === 36) return 'Cruces deducidos: son los que faltaban en el fixture publicado.';
    return null;
}

export const STORAGE = {
    apertura: 'knockout_2027_apertura',
    clausura: 'knockout_2027_clausura',
    copa: 'knockout_2027_copa',
    reducido: (league: LeagueId) => `reducido_2027_${league}`,
} as const;

/** Llave de octavos por posición: 1°-16°, 8°-9°, 4°-13°, 5°-12° / 2°-15°, 7°-10°, 3°-14°, 6°-11°. */
export const PLAYOFF_SEEDS: [number, number][] = [
    [1, 16], [8, 9], [4, 13], [5, 12],
    [2, 15], [7, 10], [3, 14], [6, 11],
];

export const byTable = (a: Team, b: Team) =>
    b.stats.pts - a.stats.pts || b.stats.goalDiff - a.stats.goalDiff || b.stats.gf - a.stats.gf;

export interface AverageRow {
    team: Team;
    pts2025: number | null;
    pts2026: number | null;
    pts2027: number;
    totalPts: number;
    totalPJ: number;
    /** null: ascendido que todavía no jugó en Primera */
    average: number | null;
}

/** Promedios 2025 + 2026 + 2027. Los ascendidos dividen solo por lo jugado en 2027. */
export function getAverages(teams: Team[]): AverageRow[] {
    return teams.map(team => {
        const a = team.averages;
        const totalPts = (a.pts2025 ?? 0) + (a.pts2026 ?? 0) + team.stats.pts;
        const totalPJ = a.pj2025 + (a.pj2026 ?? 0) + team.stats.played;
        return {
            team, totalPts, totalPJ,
            pts2025: a.pts2025, pts2026: a.pts2026 ?? null, pts2027: team.stats.pts,
            average: totalPJ > 0 ? totalPts / totalPJ : null,
        };
    }).sort((x, y) => (y.average ?? -1) - (x.average ?? -1));
}

/** Un descenso por promedios y otro por tabla anual. Si coinciden, baja el anteúltimo de la anual (criterio 2026). */
export function getRelegated(teams: Team[]) {
    const rows = getAverages(teams).filter(r => r.average !== null);
    const byAverage = rows.at(-1)?.team.id ?? null;
    const byAnnual = [...teams].sort(byTable).filter(t => t.id !== byAverage).at(-1)?.id ?? null;
    return { byAverage, byAnnual };
}

/**
 * Cupos con el criterio de 2026: Libertadores para los campeones de Apertura, Clausura y Copa Argentina
 * más los 3 mejores de la anual sin cupo; los 6 siguientes van a la Sudamericana.
 */
export function getCups(sorted: Team[], champions: (string | null)[]) {
    const decided = champions.filter((c): c is string => !!c);
    const titles = new Set(decided);
    const viaTable = 3 + (decided.length - titles.size);
    const rest = sorted.filter(t => !titles.has(t.id)).map(t => t.id);
    return {
        libertadores: new Set([...titles, ...rest.slice(0, viaTable)]),
        sudamericana: new Set(rest.slice(viaTable, viaTable + 6)),
    };
}
