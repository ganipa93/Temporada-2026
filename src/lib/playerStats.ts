import type { Match, Player, Team } from '@/lib/types';

/** Planilla de un equipo en un partido: ids de jugadores, repetidos si hizo más de uno. */
export interface SideStats {
    goals: string[];
    assists: string[];
    yellow: string[];
    red: string[];
    /** Quiénes jugaron. Sin dato: en lo simulado cuenta todo el plantel. */
    played?: string[];
}

export interface MatchPlayers { home: SideStats; away: SideStats }

/** Jugadores que aparecen en las planillas reales: id → nombre y posición */
export type Athletes = Record<string, [name: string, position: Player['position']]>;

export const emptySide = (): SideStats => ({ goals: [], assists: [], yellow: [], red: [] });

const pickOne = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** Inventa la planilla de un partido simulado según la posición de cada jugador. */
export function simulateSide(team: Team | undefined, goals: number): SideStats {
    const side = emptySide();
    const players = team?.players ?? [];
    const field = players.filter(p => p.position !== 'GK' && p.position !== 'ND');
    const weight = (p: Player) => (p.position === 'FWD' ? 5 : p.position === 'MID' ? 2 : 1);
    const total = field.reduce((sum, p) => sum + weight(p), 0);
    for (let i = 0; i < goals && field.length; i++) {
        let r = Math.random() * total;
        const scorer = field.find(p => (r -= weight(p)) <= 0) ?? field[0];
        side.goals.push(scorer.id);
        const others = field.filter(p => p !== scorer);
        if (others.length && Math.random() < 0.7) side.assists.push(pickOne(others).id);
    }
    if (players.length) {
        for (let i = Math.floor(Math.random() * 4); i > 0; i--) side.yellow.push(pickOne(players).id);
        if (Math.random() < 0.05) side.red.push(pickOne(players).id);
    }
    return side;
}

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/**
 * Suma las planillas de los partidos a cada plantel. Quien jugó y no figura en el plantel
 * (un refuerzo nuevo o un juvenil) se agrega con los datos de ESPN.
 */
export function withPlayerStats(teams: Team[], matches: Match[], athletes: Athletes = {}, onlyReal = false): Team[] {
    const sides = new Map<string, SideStats[]>();
    for (const m of matches) {
        if (!m.isPlayed || !m.players || (onlyReal && !m.isReal)) continue;
        sides.set(m.homeTeamId, [...(sides.get(m.homeTeamId) ?? []), m.players.home]);
        sides.set(m.awayTeamId, [...(sides.get(m.awayTeamId) ?? []), m.players.away]);
    }

    return teams.map(team => {
        const players = new Map(team.players.map(p =>
            [p.id, { ...p, goals: 0, assists: 0, yellowCards: 0, redCards: 0, matchesPlayed: 0 }]));
        const byName = new Map(team.players.map(p => [normalize(p.name), p.id]));
        const find = (id: string): Player | undefined => {
            const known = players.get(id);
            if (known || !athletes[id]) return known;
            const [name, position] = athletes[id];
            const sameName = byName.get(normalize(name));
            if (sameName) return players.get(sameName);
            const added: Player = { id, name, position, age: null, goals: 0, assists: 0, yellowCards: 0, redCards: 0, matchesPlayed: 0 };
            players.set(id, added);
            return added;
        };
        const add = (ids: string[], key: 'goals' | 'assists' | 'yellowCards' | 'redCards' | 'matchesPlayed') =>
            ids.forEach(id => { const p = find(id); if (p) p[key]++; });

        for (const s of sides.get(team.id) ?? []) {
            add(s.goals, 'goals');
            add(s.assists, 'assists');
            add(s.yellow, 'yellowCards');
            add(s.red, 'redCards');
            add(s.played ?? team.players.map(p => p.id), 'matchesPlayed');
        }
        return { ...team, players: [...players.values()] };
    });
}
