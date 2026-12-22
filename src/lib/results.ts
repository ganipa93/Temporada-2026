import type { MatchPlayers } from '@/lib/playerStats';
import type { Match, Team } from '@/lib/types';

/** Partido real informado por ESPN. `home` y `away` son los ids de ESPN (Team.apiId). */
export interface RealResult {
    home: number;
    away: number;
    /** null: todavía no terminó */
    score: [number, number] | null;
    /** ISO, UTC */
    date: string;
    /** false: el horario todavía no está confirmado */
    timed: boolean;
    /** Planilla, si ESPN la publicó */
    players?: MatchPlayers;
}

/** Da vuelta la localía completa: equipos, goles y planilla. */
const flip = (m: Match): Match => ({
    ...m, homeTeamId: m.awayTeamId, awayTeamId: m.homeTeamId, homeScore: m.awayScore, awayScore: m.homeScore,
    ...(m.players ? { players: { home: m.players.away, away: m.players.home } } : {}),
});

const pairKey = (a: string, b: string) => [a, b].sort().join('|');

/**
 * Aplica los partidos reales sobre el fixture. Se cruzan por par de equipos y orden cronológico
 * (primer cruce con primer cruce), así también se corrige la localía si el fixture la tenía al revés.
 */
export function applyResults(matches: Match[], teams: Team[], results: RealResult[]): Match[] {
    if (!results.length || !matches.length) return matches;
    const idOf = new Map(teams.map(t => [t.apiId, t.id]));

    const events = new Map<string, (RealResult & { homeId: string; awayId: string })[]>();
    for (const r of [...results].sort((a, b) => a.date.localeCompare(b.date))) {
        const homeId = idOf.get(r.home), awayId = idOf.get(r.away);
        if (!homeId || !awayId) continue;
        const key = pairKey(homeId, awayId);
        events.set(key, [...(events.get(key) ?? []), { ...r, homeId, awayId }]);
    }

    const legs = new Map<string, Match[]>();
    const order = (m: Match) => (m.tournament === 'clausura' ? 100 : 0) + m.round;
    for (const m of [...matches].sort((a, b) => order(a) - order(b))) {
        const key = pairKey(m.homeTeamId, m.awayTeamId);
        legs.set(key, [...(legs.get(key) ?? []), m]);
    }

    const patched = new Map<string, Match>();
    for (const [key, ms] of legs) {
        const evs = events.get(key);
        if (!evs) continue;
        const flipped = evs[0].homeId !== ms[0].homeTeamId;
        ms.forEach((m, i) => {
            const base = flipped ? flip(m) : m;
            const e = evs[i];
            if (!e) { patched.set(m.id, base); return; }
            const next: Match = { ...base, homeTeamId: e.homeId, awayTeamId: e.awayId, isProvisional: false };
            if (e.timed) next.kickoff = e.date;
            if (e.score) Object.assign(next, { homeScore: e.score[0], awayScore: e.score[1], isPlayed: true, isReal: true, players: e.players });
            patched.set(m.id, next);
        });
    }
    return matches.map(m => patched.get(m.id) ?? m);
}
