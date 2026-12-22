import { useState, useEffect, useMemo } from 'react';
import type { Team, Match } from '@/lib/types';
import { TEAMS as PRIMERA_TEAMS } from '@/lib/data/primera/teams';
import PRIMERA_FIXTURE from '@/lib/data/primera/official_fixture.json';
import { TEAMS as NACIONAL_B_TEAMS } from '@/lib/data/nacional-b/teams';
import NACIONAL_B_FIXTURE from '@/lib/data/nacional-b/official_fixture.json';
import { TEAMS as B_METRO_TEAMS } from '@/lib/data/b-metro/teams';
import B_METRO_FIXTURE from '@/lib/data/b-metro/official_fixture.json';

import { byTable, isSingleTable, STORAGE } from '@/lib/season';
import { getRating, sampleScore } from '@/lib/strength';
import { simulateSide, withPlayerStats } from '@/lib/playerStats';
import { applyResults } from '@/lib/results';
import { useRealResults } from '@/hooks/useRealResults';
import { useLeague } from '@/hooks/useLeague';

const LEAGUES_DATA = {
    primera: { teams: PRIMERA_TEAMS, fixture: PRIMERA_FIXTURE as Match[] },
    'nacional-b': { teams: NACIONAL_B_TEAMS, fixture: NACIONAL_B_FIXTURE as Match[] },
    'b-metro': { teams: B_METRO_TEAMS, fixture: B_METRO_FIXTURE as Match[] }
};

// Clave con la temporada, para no levantar datos guardados de 2026
const storageKey = (leagueId: string) => `tournament_matches_${leagueId}_2027_v1`;

export const useTournament = () => {
    const { league: leagueId } = useLeague();
    const defaultData = LEAGUES_DATA[leagueId] || LEAGUES_DATA.primera;
    const teams = defaultData.teams;
    const [storedMatches, setMatches] = useState<Match[]>([]);
    const { data: real } = useRealResults(leagueId);

    // Lo real siempre pisa lo simulado
    const matches = useMemo(
        () => applyResults(storedMatches, teams, real?.results ?? []),
        [storedMatches, teams, real]);

    // Carga lo guardado sobre el fixture oficial, que es el que manda en los cruces
    useEffect(() => {
        const { fixture } = LEAGUES_DATA[leagueId];
        // Los planteles ya no se guardan: las estadísticas salen de los partidos
        localStorage.removeItem(`tournament_teams_${leagueId}_2027_v1`);
        let saved = new Map<string, Match>();
        try {
            saved = new Map((JSON.parse(localStorage.getItem(storageKey(leagueId)) ?? '[]') as Match[]).map(m => [m.id, m]));
        } catch { /* datos ilegibles: se empieza de cero */ }
        setMatches(fixture.map(m => {
            const old = saved.get(m.id);
            const sameTeams = old && [old.homeTeamId, old.awayTeamId].every(id => id === m.homeTeamId || id === m.awayTeamId);
            return sameTeams ? { ...m, ...old } : m;
        }));
    }, [leagueId]);

    useEffect(() => {
        if (matches.length === 0) return;
        try { localStorage.setItem(storageKey(leagueId), JSON.stringify(matches)); } catch { /* sin espacio */ }
    }, [matches, leagueId]);

    // --- Simulation Logic ---

    const played = (match: Match, homeScore: number, awayScore: number): Match => ({
        ...match, homeScore, awayScore, isPlayed: true,
        players: {
            home: simulateSide(teams.find(t => t.id === match.homeTeamId), homeScore),
            away: simulateSide(teams.find(t => t.id === match.awayTeamId), awayScore),
        },
    });

    const simulate = (match: Match): Match => {
        const home = teams.find(t => t.id === match.homeTeamId);
        const away = teams.find(t => t.id === match.awayTeamId);
        return played(match, ...sampleScore(home && getRating(home), away && getRating(away)));
    };

    const simulateWhere = (test: (m: Match) => boolean) =>
        setMatches(matches.map(m => (!m.isPlayed && test(m) ? simulate(m) : m)));

    /** Recibe el id de un partido, o el torneo para jugar el próximo pendiente. */
    const simulateMatch = (matchIdOrTournament: string) => {
        const next = matches.find(m => m.id === matchIdOrTournament)
            ?? matches.find(m => m.tournament === matchIdOrTournament && !m.isPlayed);
        if (next) simulateWhere(m => m.id === next.id);
    };

    const simulateNextRound = (tournament: 'apertura' | 'clausura' = 'apertura') => {
        const round = Math.min(...matches.filter(m => m.tournament === tournament && !m.isPlayed).map(m => m.round));
        simulateWhere(m => m.tournament === tournament && m.round === round);
    };

    const simulateAll = (tournament?: 'apertura' | 'clausura') =>
        simulateWhere(m => !tournament || m.tournament === tournament);

    const resetTournament = () => {
        localStorage.removeItem(storageKey(leagueId));
        if (leagueId === 'primera') {
            localStorage.removeItem(STORAGE.apertura);
            localStorage.removeItem(STORAGE.clausura);
        } else {
            localStorage.removeItem(STORAGE.reducido(leagueId));
        }
        window.location.reload();
    };

    /** Resultado cargado a mano: sin planilla, porque no se sabe quién hizo los goles. */
    const updateMatch = (id: string, homeScore: number | null, awayScore: number | null) => {
        setMatches(matches.map(m => m.id === id && !m.isReal
            ? { ...m, homeScore, awayScore, isPlayed: homeScore !== null && awayScore !== null, players: undefined }
            : m));
    };

    const bulkUpdateMatches = (updated: Match[]) => {
        setMatches(updated.map(m =>
            (m.isPlayed && !m.isReal && !matches.find(x => x.id === m.id)?.isPlayed ? played(m, m.homeScore!, m.awayScore!) : m)));
    };

    /** Planteles con las estadísticas sumadas de un torneo o de toda la temporada. */
    const getPlayerStats = (tournament?: 'apertura' | 'clausura', onlyReal = false) =>
        withPlayerStats(teams, tournament ? matches.filter(m => m.tournament === tournament) : matches, real?.athletes, onlyReal);

    const getStandings = (tournament: 'apertura' | 'clausura') => {
        const currentStatsMap: Record<string, Team['stats']> = {};
        const currentStreaksMap: Record<string, Team['streaks']> = {};
        const homeStatsMap: Record<string, Team['stats']> = {};
        const awayStatsMap: Record<string, Team['stats']> = {};
        const formMap: Record<string, string[]> = {};

        teams.forEach(t => {
            currentStatsMap[t.id] = { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, gc: 0, pts: 0, goalDiff: 0 };
            currentStreaksMap[t.id] = { win: 0, unbeaten: 0, loss: 0 };
            homeStatsMap[t.id] = { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, gc: 0, pts: 0, goalDiff: 0 };
            awayStatsMap[t.id] = { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, gc: 0, pts: 0, goalDiff: 0 };
            formMap[t.id] = [];
        });

        const relevantMatches = matches.filter(m => m.tournament === tournament && m.isPlayed)
            .sort((a, b) => a.round - b.round);

        relevantMatches.forEach(m => {
            if (m.homeScore === null || m.awayScore === null) return;

            const homeId = m.homeTeamId;
            const awayId = m.awayTeamId;

            const h = currentStatsMap[homeId];
            const hs = currentStreaksMap[homeId];
            const hh = homeStatsMap[homeId];
            if (h && hs && hh) {
                h.played++; hh.played++;
                h.gf += m.homeScore; hh.gf += m.homeScore;
                h.gc += m.awayScore; hh.gc += m.awayScore;
                h.goalDiff = h.gf - h.gc; hh.goalDiff = hh.gf - hh.gc;

                if (m.homeScore > m.awayScore) {
                    h.won++; hh.won++; h.pts += 3; hh.pts += 3;
                    hs.win++; hs.unbeaten++; hs.loss = 0;
                    formMap[homeId].push('W');
                }
                else if (m.homeScore === m.awayScore) {
                    h.drawn++; hh.drawn++; h.pts += 1; hh.pts += 1;
                    hs.win = 0; hs.unbeaten++; hs.loss = 0;
                    formMap[homeId].push('D');
                }
                else {
                    h.lost++; hh.lost++;
                    hs.win = 0; hs.unbeaten = 0; hs.loss++;
                    formMap[homeId].push('L');
                }
                if (formMap[homeId].length > 5) formMap[homeId].shift();
            }

            const a = currentStatsMap[awayId];
            const as = currentStreaksMap[awayId];
            const aa = awayStatsMap[awayId];
            if (a && as && aa) {
                a.played++; aa.played++;
                a.gf += m.awayScore; aa.gf += m.awayScore;
                a.gc += m.homeScore; aa.gc += m.homeScore;
                a.goalDiff = a.gf - a.gc; aa.goalDiff = aa.gf - aa.gc;

                if (m.awayScore > m.homeScore) {
                    a.won++; aa.won++; a.pts += 3; aa.pts += 3;
                    as.win++; as.unbeaten++; as.loss = 0;
                    formMap[awayId].push('W');
                }
                else if (m.awayScore === m.homeScore) {
                    a.drawn++; aa.drawn++; a.pts += 1; aa.pts += 1;
                    as.win = 0; as.unbeaten++; as.loss = 0;
                    formMap[awayId].push('D');
                }
                else {
                    a.lost++; aa.lost++;
                    as.win = 0; as.unbeaten = 0; as.loss++;
                    formMap[awayId].push('L');
                }
                if (formMap[awayId].length > 5) formMap[awayId].shift();
            }
        });

        const maxRoundPlayed = relevantMatches.length > 0 ? Math.max(...relevantMatches.map(m => m.round)) : 0;
        const positionHistoryMap: Record<string, number[]> = {};
        teams.forEach(t => positionHistoryMap[t.id] = []);

        for (let r = 1; r <= maxRoundPlayed; r++) {
            const tempStats: Record<string, { pts: number, gd: number, gf: number }> = {};
            teams.forEach(t => tempStats[t.id] = { pts: 0, gd: 0, gf: 0 });

            relevantMatches.filter(m => m.round <= r).forEach(m => {
                const h = tempStats[m.homeTeamId];
                const a = tempStats[m.awayTeamId];
                if (!h || !a) return;
                h.gf += m.homeScore!; h.gd += (m.homeScore! - m.awayScore!);
                a.gf += m.awayScore!; a.gd += (m.awayScore! - m.homeScore!);
                if (m.homeScore! > m.awayScore!) h.pts += 3;
                else if (m.homeScore === m.awayScore) { h.pts += 1; a.pts += 1; }
                else a.pts += 3;
            });

            ['A', 'B'].forEach(zone => {
                const zoneTeams = teams.filter(t => t.zone === zone)
                    .map(t => ({ id: t.id, ...tempStats[t.id] }))
                    .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);

                zoneTeams.forEach((team, index) => {
                    positionHistoryMap[team.id].push(index + 1);
                });
            });
        }

        const computedTeams = getPlayerStats(tournament).map(t => ({
            ...t,
            stats: currentStatsMap[t.id] || t.stats,
            streaks: currentStreaksMap[t.id] || t.streaks,
            form: formMap[t.id] || [],
            homeStats: homeStatsMap[t.id] || t.stats,
            awayStats: awayStatsMap[t.id] || t.stats,
            positionHistory: positionHistoryMap[t.id] || []
        }));

        const zoneA = computedTeams.filter(t => isSingleTable(leagueId) || t.zone === 'A').sort(byTable);
        const zoneB = computedTeams.filter(t => !isSingleTable(leagueId) && t.zone === 'B').sort(byTable);

        return { A: zoneA, B: zoneB, all: computedTeams };
    };

    const getCombinedStats = () => {
        const currentStatsMap: Record<string, Team['stats']> = {};
        teams.forEach(t => {
            currentStatsMap[t.id] = { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, gc: 0, pts: 0, goalDiff: 0 };
        });

        const playedMatches = matches.filter(m => m.isPlayed);

        playedMatches.forEach(m => {
            if (m.homeScore === null || m.awayScore === null) return;
            const homeId = m.homeTeamId; const awayId = m.awayTeamId;
            const h = currentStatsMap[homeId];
            if (h) {
                h.played++; h.gf += m.homeScore; h.gc += m.awayScore; h.goalDiff = h.gf - h.gc;
                if (m.homeScore > m.awayScore) { h.pts += 3; h.won++; } 
                else if (m.homeScore === m.awayScore) { h.pts += 1; h.drawn++; }
                else { h.lost++; }
            }
            const a = currentStatsMap[awayId];
            if (a) {
                a.played++; a.gf += m.awayScore; a.gc += m.homeScore; a.goalDiff = a.gf - a.gc;
                if (m.awayScore > m.homeScore) { a.pts += 3; a.won++; } 
                else if (m.awayScore === m.homeScore) { a.pts += 1; a.drawn++; }
                else { a.lost++; }
            }
        });

        return getPlayerStats().map(t => ({
            ...t,
            stats: currentStatsMap[t.id],
            streaks: { win: 0, unbeaten: 0, loss: 0 },
            form: [],
            homeStats: currentStatsMap[t.id],
            awayStats: currentStatsMap[t.id],
            positionHistory: []
        }));
    };

    return {
        teams,
        matches,
        resultsUpdatedAt: real?.updatedAt,
        simulateMatch,
        simulateNextRound,
        simulateAll,
        resetTournament,
        updateMatch,
        bulkUpdateMatches,
        getStandings,
        getCombinedStats,
        getPlayerStats
    };
};
