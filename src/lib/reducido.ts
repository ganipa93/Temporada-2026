import type { Team } from '@/lib/types';
import type { LeagueId } from '@/lib/season';
import { byTable } from '@/lib/season';
import { getRating, sampleScore } from '@/lib/strength';

/** Rival de promoción: sale de otra categoría y todavía no se conoce. */
export const RIVAL = 'rival';
/** Puntos por partido supuestos para ese rival. */
const RIVAL_RATING = 1.1;

export interface Tie {
    key: string;
    /** El mejor ubicado: local en el partido único y en la revancha */
    first: string | null;
    second: string | null;
    winner: string | null;
}

export interface Stage {
    id: string;
    name: string;
    rule: string;
    legs: 1 | 2;
    neutral?: boolean;
    /** El empate global clasifica al mejor ubicado; si no, penales */
    advantage: boolean;
    ties: Tie[];
}

export type Picks = Record<string, string>;

const tie = (stage: string, first: string | null, second: string | null, picks: Picks): Tie => {
    const key = `${stage}:${[first, second].map(x => x ?? '-').sort().join('|')}`;
    const winner = first && second && (picks[key] === first || picks[key] === second) ? picks[key] : null;
    return { key, first, second, winner };
};

/** Cruces reordenados por posición: mejor contra peor. Sin todos los clasificados, quedan a definir. */
const reseed = (stage: string, ids: (string | null)[], rank: string[], picks: Picks): Tie[] => {
    const n = ids.length;
    const ready = ids.every(Boolean);
    const sorted = ready ? [...ids as string[]].sort((a, b) => rank.indexOf(a) - rank.indexOf(b)) : ids.map(() => null);
    return Array.from({ length: n / 2 }, (_, i) => tie(stage, sorted[i], sorted[n - 1 - i], picks));
};

const winnersOf = (ties: Tie[]) => ties.map(t => t.winner);

const TWO_LEGS = 'Ida y vuelta, revancha en cancha del mejor ubicado.';

export interface Bracket {
    /** Final por el primer ascenso (solo Nacional) */
    final: Stage | null;
    reducido: Stage[];
    promotions: Stage;
    /** Ascendidos: directo y por Reducido */
    promoted: [string | null, string | null];
}

export function buildBracket(league: LeagueId, A: Team[], B: Team[], picks: Picks): Bracket {
    const id = (z: Team[], pos: number) => z[pos - 1]?.id ?? null;

    if (league === 'nacional-b') {
        const final: Stage = {
            id: 'final', name: 'Final por el primer ascenso', rule: 'Partido único en cancha neutral.', legs: 1, neutral: true, advantage: false,
            ties: [tie('final', id(A, 1), id(B, 1), picks)],
        };
        const champion = final.ties[0].winner;
        const loser = champion ? (champion === final.ties[0].first ? final.ties[0].second : final.ties[0].first) : null;
        // Orden general: el perdedor de la final primero; después por puesto en la zona y por puntos
        const pos = (t: Team) => Math.max(A.indexOf(t), B.indexOf(t));
        const rank = [...A, ...B].sort((x, y) => pos(x) - pos(y) || byTable(x, y)).map(t => t.id);
        if (loser) rank.unshift(...rank.splice(rank.indexOf(loser), 1));

        const seeds: [Team[], number, Team[], number][] = [
            [A, 2, B, 8], [B, 2, A, 8], [A, 3, B, 7], [B, 3, A, 7], [A, 4, B, 6], [B, 4, A, 6], [A, 5, B, 5],
        ];
        const r1 = seeds.map(([z, p, y, q]) => {
            const pair = [id(z, p), id(y, q)].sort((a, b) => rank.indexOf(a!) - rank.indexOf(b!));
            return tie('r1', pair[0], pair[1], picks);
        });
        const r2 = reseed('r2', [loser, ...winnersOf(r1)], rank, picks);
        const r3 = reseed('r3', winnersOf(r2), rank, picks);
        const r4 = reseed('r4', winnersOf(r3), rank, picks);
        return {
            final,
            reducido: [
                { id: 'r1', name: 'Primera ronda', rule: 'Partido único en cancha del mejor ubicado, con ventaja deportiva.', legs: 1, advantage: true, ties: r1 },
                { id: 'r2', name: 'Cuartos', rule: `Se suma el perdedor de la final. ${TWO_LEGS} Ventaja deportiva.`, legs: 2, advantage: true, ties: r2 },
                { id: 'r3', name: 'Semifinales', rule: `${TWO_LEGS} Ventaja deportiva.`, legs: 2, advantage: true, ties: r3 },
                { id: 'r4', name: 'Final', rule: 'Ida y vuelta. Si empatan, penales.', legs: 2, advantage: false, ties: r4 },
            ],
            promotions: promotionStage([id(A, 16), id(B, 16)], picks),
            promoted: [champion, r4[0].winner],
        };
    }

    const rank = A.map(t => t.id);
    const q = [2, 3, 4, 5].map(p => tie('r1', id(A, p), id(A, 11 - p), picks));
    const s = reseed('r2', winnersOf(q), rank, picks);
    const f = reseed('r3', winnersOf(s), rank, picks);
    const rule = `${TWO_LEGS} Si empatan, penales.`;
    return {
        final: null,
        reducido: [
            { id: 'r1', name: 'Cuartos', rule, legs: 2, advantage: false, ties: q },
            { id: 'r2', name: 'Semifinales', rule, legs: 2, advantage: false, ties: s },
            { id: 'r3', name: 'Final', rule, legs: 2, advantage: false, ties: f },
        ],
        promotions: promotionStage([id(A, 21)], picks),
        promoted: [id(A, 1), f[0].winner],
    };
}

const promotionStage = (ids: (string | null)[], picks: Picks): Stage => ({
    id: 'promo', name: 'Promociones', legs: 2, advantage: true,
    rule: 'Ida y vuelta, revancha en cancha del equipo de la categoría superior, que se mantiene si empatan.',
    ties: ids.map((id, i) => tie(`promo${i}`, id, id && RIVAL, picks)),
});

const playTie = (stage: Stage, first: number, second: number): boolean => {
    let diff = 0;
    if (stage.legs === 2) {
        const [h, a] = sampleScore(second, first);
        diff += a - h;
    }
    const [h, a] = sampleScore(first, second, stage.neutral);
    diff += h - a;
    return diff === 0 ? stage.advantage || Math.random() < 0.5 : diff > 0;
};

/** Juega todos los cruces que falten, ronda por ronda. */
export function simulateBracket(league: LeagueId, A: Team[], B: Team[], start: Picks): Picks {
    const picks = { ...start };
    const rating = new Map([...A, ...B].map(t => [t.id, getRating(t) ?? 1]));
    rating.set(RIVAL, RIVAL_RATING);
    for (let pending = true; pending;) {
        pending = false;
        const { final, reducido, promotions } = buildBracket(league, A, B, picks);
        for (const stage of [...(final ? [final] : []), ...reducido, promotions]) {
            for (const t of stage.ties) {
                if (t.winner || !t.first || !t.second) continue;
                picks[t.key] = playTie(stage, rating.get(t.first)!, rating.get(t.second)!) ? t.first : t.second;
                pending = true;
            }
        }
    }
    return picks;
}
