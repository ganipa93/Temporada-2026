import type { MatchPlayers } from '@/lib/playerStats';

export type Zone = 'A' | 'B';

export interface Player {
    id: string;
    name: string;
    position: 'GK' | 'DEF' | 'MID' | 'FWD' | 'ND'; // ND: posición sin confirmar
    age: number | null;
    goals: number;
    assists: number;
    yellowCards: number;
    redCards: number;
    matchesPlayed: number;
}

export interface AverageStats {
    pts2024?: number | null;
    pj2024?: number;
    pts2025: number | null; // null if not in first division
    pj2025: number; // 0 if not played
    pts2026?: number | null;
    pj2026?: number;
}

export interface Team {
    id: string;
    apiId: number; // id en ESPN: con él se cruzan los resultados reales
    name: string;
    shortName: string;
    logo: string;
    zone: Zone;
    coach: string;
    coachNote?: string;
    staff?: { role: string; names: string }[];
    staffNote?: string;
    stadium: string;
    stadiumCapacity: number;
    membersCount: number;
    formation: string;
    players: Player[];
    stats: {
        played: number;
        won: number;
        drawn: number;
        lost: number;
        gf: number;
        gc: number;
        pts: number;
        goalDiff: number;
    };
    streaks: {
        win: number;
        unbeaten: number;
        loss: number;
    };
    form: string[];
    homeStats: Team['stats'];
    awayStats: Team['stats'];
    positionHistory: number[];
    averages: AverageStats;
    rating?: number; // puntos por partido supuestos, si no alcanza con los promedios
}

export interface Match {
    id: string;
    round: number;
    homeTeamId: string;
    awayTeamId: string;
    homeScore: number | null;
    awayScore: number | null;
    isPlayed: boolean;
    tournament: 'apertura' | 'clausura';
    date?: string; // ISO
    isClasico?: boolean; // clásico o emparejamiento: se repite en el Clausura con la localía invertida
    isProvisional?: boolean; // cruce no confirmado
    isReal?: boolean; // resultado real, no simulado
    players?: MatchPlayers; // goles, asistencias y tarjetas por jugador
    kickoff?: string; // ISO en UTC, solo con horario confirmado
    type?: 'regular' | 'interzonal' | 'interzonal_special'; // Optional to maintain compat
}

export interface PlayoffMatch {
    id: string;
    round: 'Octavos' | 'Cuartos' | 'Semis' | 'Final';
    homeTeamId?: string; // Can be undefined if not yet determined
    awayTeamId?: string;
    homeScore?: number;
    awayScore?: number;
    winnerId?: string;
    nextMatchId?: string; // To link the bracket
}
