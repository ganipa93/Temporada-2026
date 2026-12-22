import type { Team } from '@/lib/types';

/**
 * Modelo de goles (Poisson) según el rendimiento de cada equipo.
 * Medias y peso K calibrados con 202 partidos del Apertura 2026, usando solo los puntos de 2025
 * como predictor (K = 0,4 fue el valor de máxima verosimilitud).
 */
const HOME_GOALS = 1.17;
const AWAY_GOALS = 0.87;
const K = 0.4;
/** Puntos por partido supuestos para un ascendido y para un equipo que no está en Primera. */
const PROMOTED = 1.0;
export const LOWER_DIVISION = 0.6;

/** Puntos por partido: 60% temporada 2026, 40% temporada 2025. null = liga sin datos. */
export function getRating({ averages: a, rating }: Pick<Team, 'averages' | 'rating'>): number | null {
    if (rating !== undefined) return rating;
    if (a.pj2026 === undefined) return null;
    const p25 = a.pts2025 !== null && a.pj2025 > 0 ? a.pts2025 / a.pj2025 : null;
    const p26 = a.pts2026 != null && a.pj2026 > 0 ? a.pts2026 / a.pj2026 : null;
    if (p26 === null) return PROMOTED;
    return p25 === null ? p26 : p26 * 0.6 + p25 * 0.4;
}

function poisson(mean: number): number {
    const limit = Math.exp(-mean);
    let n = 0;
    for (let p = Math.random(); p > limit; p *= Math.random()) n++;
    return n;
}

/** Resultado simulado [local, visitante]. Sin datos de fuerza usa el sorteo simple (0-3 / 0-2). */
export function sampleScore(home: number | null | undefined, away: number | null | undefined, neutral = false): [number, number] {
    if (home == null || away == null) return [Math.floor(Math.random() * 4), Math.floor(Math.random() * 3)];
    const base = (HOME_GOALS + AWAY_GOALS) / 2;
    const edge = Math.exp(K * (home - away));
    return [poisson((neutral ? base : HOME_GOALS) * edge), poisson((neutral ? base : AWAY_GOALS) / edge)];
}

/** Ganador de un cruce a partido único: true si pasa el primero. El empate se define 50/50 por penales. */
export function sampleKnockout(first: number, second: number, neutral: boolean): boolean {
    const [a, b] = sampleScore(first, second, neutral);
    return a === b ? Math.random() < 0.5 : a > b;
}
