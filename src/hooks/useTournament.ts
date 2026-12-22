import { useState, useEffect, useRef } from 'react';
import type { Team, Match } from '@/lib/types';
import { TEAMS as PRIMERA_TEAMS } from '@/lib/data/primera/teams';
import PRIMERA_FIXTURE from '@/lib/data/primera/official_fixture.json';
import { TEAMS as NACIONAL_B_TEAMS } from '@/lib/data/nacional-b/teams';
import NACIONAL_B_FIXTURE from '@/lib/data/nacional-b/official_fixture.json';
import { TEAMS as B_METRO_TEAMS } from '@/lib/data/b-metro/teams';
import B_METRO_FIXTURE from '@/lib/data/b-metro/official_fixture.json';

import { byTable, isSingleTable, STORAGE } from '@/lib/season';
import { getRating, sampleScore } from '@/lib/strength';
import { useLeague } from '@/components/providers/LeagueProvider';

const LEAGUES_DATA = {
    primera: { teams: PRIMERA_TEAMS, fixture: PRIMERA_FIXTURE as Match[] },
    'nacional-b': { teams: NACIONAL_B_TEAMS, fixture: NACIONAL_B_FIXTURE as Match[] },
    'b-metro': { teams: B_METRO_TEAMS, fixture: B_METRO_FIXTURE as Match[] }
};

// Primera cambió de temporada: clave nueva para no levantar datos guardados de 2026
const storageKeys = (leagueId: string) => {
    const suffix = leagueId === 'primera' ? 'primera_2027_v1' : `${leagueId}_v9`;
    return { teams: `tournament_teams_${suffix}`, matches: `tournament_matches_${suffix}` };
};

export const useTournament = () => {
    const { league: leagueId } = useLeague();
    const defaultData = LEAGUES_DATA[leagueId] || LEAGUES_DATA.primera;
    const [teams, setTeams] = useState<Team[]>(defaultData.teams);
    const [matches, setMatches] = useState<Match[]>([]);
    
    // To ensure we reload if leagueId changes dynamically
    const prevLeagueRef = useRef(leagueId);

    // Initialize/Load Data
    useEffect(() => {
        if (prevLeagueRef.current !== leagueId) {
            prevLeagueRef.current = leagueId;
            setMatches([]); // Reset before loading new league
        }

        const { teams: lsTeamsKey, matches: lsMatchesKey } = storageKeys(leagueId);
        
        const storedTeamsRaw = localStorage.getItem(lsTeamsKey);
        const storedMatchesRaw = localStorage.getItem(lsMatchesKey);
        
        const CURRENT_TEAMS = LEAGUES_DATA[leagueId].teams;
        const CURRENT_FIXTURE = LEAGUES_DATA[leagueId].fixture;

        if (storedTeamsRaw && storedMatchesRaw) {
            const migratedTeams = JSON.parse(storedTeamsRaw) as Team[];

            // Consistent matches with migrated IDs (Source of truth for IDs is CURRENT_FIXTURE)
            const migratedMatches = (JSON.parse(storedMatchesRaw) as Match[]).map(m => {
                const officialMatch = CURRENT_FIXTURE.find(om => om.id === m.id);
                if (officialMatch) {
                    return {
                        ...m,
                        homeTeamId: officialMatch.homeTeamId,
                        awayTeamId: officialMatch.awayTeamId
                    };
                }
                return m;
            });

            // Merge with CURRENT_TEAMS to get new fields like apiId without losing current stats
            const finalTeams = migratedTeams.map(st => {
                const sourceTeam = CURRENT_TEAMS.find(t => t.id === st.id);
                if (!sourceTeam) return st;

                // Primera: plantel, técnico y promedios siempre salen del código;
                // solo se conservan las estadísticas simuladas de cada jugador.
                if (leagueId === 'primera') {
                    const saved = new Map(st.players.map(p => [p.id, p]));
                    return {
                        ...sourceTeam,
                        players: sourceTeam.players.map(p => {
                            const old = saved.get(p.id);
                            return old ? { ...p, goals: old.goals, assists: old.assists, yellowCards: old.yellowCards, redCards: old.redCards, matchesPlayed: old.matchesPlayed } : p;
                        })
                    };
                }

                // If stored team has no players, or we are in B Metro (just updated), 
                // we might want to take the fresh roster and stats.
                const shouldRefreshRoster = st.players.length === 0 || leagueId === 'b-metro';

                return {
                    ...st,
                    apiId: sourceTeam.apiId,
                    // If refreshing, take source players. Otherwise, keep current but maybe update metadata.
                    players: shouldRefreshRoster ? sourceTeam.players : st.players
                };
            });

            setTeams(finalTeams);
            setMatches(migratedMatches);
        } else {
            // Use Official Fixture
            setMatches(CURRENT_FIXTURE);
            setTeams(CURRENT_TEAMS);
        }
    }, [leagueId]);

    // Persistence
    useEffect(() => {
        if (matches.length > 0) {
            const keys = storageKeys(leagueId);
            localStorage.setItem(keys.teams, JSON.stringify(teams));
            localStorage.setItem(keys.matches, JSON.stringify(matches));
        }
    }, [teams, matches, leagueId]);

    // --- Simulation Logic ---

    const distributeStats = (team: Team, goalsCount: number): Team => {
        const newTeam = { ...team, players: team.players.map(p => ({ ...p })) };

        newTeam.players.forEach(p => p.matchesPlayed += 1);

        const scorers = newTeam.players.filter(p => p.position === 'FWD' || p.position === 'MID' || p.position === 'DEF');
        for (let i = 0; i < goalsCount; i++) {
            if (scorers.length > 0) {
                const weights = scorers.map(p => p.position === 'FWD' ? 5 : p.position === 'MID' ? 2 : 1);
                const totalWeight = weights.reduce((a, b) => a + b, 0);
                let r = Math.random() * totalWeight;
                let foundIdx = 0;
                for (let j = 0; j < scorers.length; j++) {
                    r -= weights[j];
                    if (r <= 0) { foundIdx = j; break; }
                }
                scorers[foundIdx].goals += 1;

                if (Math.random() < 0.7) {
                    const assisters = newTeam.players.filter(p => p.id !== scorers[foundIdx].id && (p.position === 'MID' || p.position === 'FWD' || p.position === 'DEF'));
                    if (assisters.length > 0) {
                        const randomAssister = assisters[Math.floor(Math.random() * assisters.length)];
                        randomAssister.assists += 1;
                    }
                }
            }
        }

        if (newTeam.players.length > 0) {
            const yellowCount = Math.floor(Math.random() * 4);
            for (let i = 0; i < yellowCount; i++) {
                const p = newTeam.players[Math.floor(Math.random() * newTeam.players.length)];
                p.yellowCards += 1;
            }

            if (Math.random() < 0.05) {
                const p = newTeam.players[Math.floor(Math.random() * newTeam.players.length)];
                p.redCards += 1;
            }
        }

        return newTeam;
    };

    const simulateScore = (match: Match) => {
        const home = teams.find(t => t.id === match.homeTeamId);
        const away = teams.find(t => t.id === match.awayTeamId);
        return sampleScore(home && getRating(home), away && getRating(away));
    };

    const simulateMatch = (matchIdOrTournament: string) => {
        let matchIndex = matches.findIndex(m => m.id === matchIdOrTournament);
        
        // If passed a tournament string instead of an ID, find the next unplayed match
        if (matchIndex === -1 && ['apertura', 'clausura', 'anual'].includes(matchIdOrTournament)) {
            matchIndex = matches.findIndex(m => m.tournament === matchIdOrTournament && !m.isPlayed);
        }

        if (matchIndex === -1) return;

        const match = matches[matchIndex];
        if (match.isPlayed) return;

        const [homeScore, awayScore] = simulateScore(match);

        const updatedMatch = {
            ...match,
            homeScore,
            awayScore,
            isPlayed: true
        };

        const newMatches = [...matches];
        newMatches[matchIndex] = updatedMatch;
        setMatches(newMatches);

        setTeams(prevTeams => {
            const homeTeam = prevTeams.find(t => t.id === match.homeTeamId);
            const awayTeam = prevTeams.find(t => t.id === match.awayTeamId);

            if (!homeTeam || !awayTeam) return prevTeams;

            const newHome = distributeStats(homeTeam, homeScore);
            const newAway = distributeStats(awayTeam, awayScore);

            return prevTeams.map(t => {
                if (t.id === newHome.id) return newHome;
                if (t.id === newAway.id) return newAway;
                return t;
            });
        });
    };

    const simulateNextRound = (tournament?: 'apertura' | 'clausura') => {
        const activeTournament = tournament || 'apertura';

        const unplayedMatches = matches.filter(m => m.tournament === activeTournament && !m.isPlayed);
        if (unplayedMatches.length === 0) return;

        const nextRound = Math.min(...unplayedMatches.map(m => m.round));
        const matchesToSimulate = matches.filter(m => m.tournament === activeTournament && m.round === nextRound && !m.isPlayed);

        const newMatches = [...matches];
        let tempTeams = [...teams];

        matchesToSimulate.forEach(match => {
            const index = newMatches.findIndex(m => m.id === match.id);
            if (index !== -1) {
                const [homeScore, awayScore] = simulateScore(match);

                newMatches[index] = { ...match, homeScore, awayScore, isPlayed: true };

                const homeTeamIdx = tempTeams.findIndex(t => t.id === match.homeTeamId);
                const awayTeamIdx = tempTeams.findIndex(t => t.id === match.awayTeamId);

                if (homeTeamIdx !== -1 && awayTeamIdx !== -1) {
                    tempTeams[homeTeamIdx] = distributeStats(tempTeams[homeTeamIdx], homeScore);
                    tempTeams[awayTeamIdx] = distributeStats(tempTeams[awayTeamIdx], awayScore);
                }
            }
        });

        setMatches(newMatches);
        setTeams(tempTeams);
    };

    const simulateAll = (tournament?: 'apertura' | 'clausura') => {
        const newMatches = [...matches];
        let tempTeams = [...teams];

        newMatches.forEach((match, index) => {
            if (tournament && match.tournament !== tournament) return;

            if (!match.isPlayed) {
                const [homeScore, awayScore] = simulateScore(match);

                newMatches[index] = { ...match, homeScore, awayScore, isPlayed: true };

                const homeTeamIdx = tempTeams.findIndex(t => t.id === match.homeTeamId);
                const awayTeamIdx = tempTeams.findIndex(t => t.id === match.awayTeamId);

                if (homeTeamIdx !== -1 && awayTeamIdx !== -1) {
                    tempTeams[homeTeamIdx] = distributeStats(tempTeams[homeTeamIdx], homeScore);
                    tempTeams[awayTeamIdx] = distributeStats(tempTeams[awayTeamIdx], awayScore);
                }
            }
        });

        setMatches(newMatches);
        setTeams(tempTeams);
    };

    const resetTournament = () => {
        const keys = storageKeys(leagueId);
        localStorage.removeItem(keys.teams);
        localStorage.removeItem(keys.matches);
        if (leagueId === 'primera') {
            localStorage.removeItem(STORAGE.apertura);
            localStorage.removeItem(STORAGE.clausura);
        }
        window.location.reload();
    };

    const updateMatch = (id: string, homeScore: number | null, awayScore: number | null) => {
        setMatches(prev => prev.map(m =>
            m.id === id ? { ...m, homeScore, awayScore, isPlayed: homeScore !== null && awayScore !== null } : m
        ));
    };

    const bulkUpdateMatches = (updatedMatches: Match[]) => {
        setMatches(updatedMatches);
    };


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

        const computedTeams = teams.map(t => ({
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

        return teams.map(t => ({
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
        simulateMatch,
        simulateNextRound,
        simulateAll,
        resetTournament,
        updateMatch,
        bulkUpdateMatches,
        getStandings,
        getCombinedStats
    };
};
