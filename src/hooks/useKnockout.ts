import { useCallback, useEffect, useMemo, useState } from 'react';

export type Pair = [string | null, string | null];
type Winners = (string | null)[][];
interface Saved { sig: string; winners: Winners }

export const pairsSignature = (pairs: Pair[]) => pairs.flat().map(x => x ?? '-').join('|');

const emptyWinners = (matches: number): Winners => {
    const out: Winners = [];
    for (let n = matches; n >= 1; n = n / 2) out.push(Array(n).fill(null));
    return out;
};

const read = (key: string, sig: string): Winners | null => {
    try {
        const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Saved | null;
        return saved?.sig === sig ? saved.winners : null;
    } catch { return null; }
};

/** Campeón guardado de una llave, solo si se jugó con los mismos cruces iniciales. */
export const readChampion = (key: string, pairs: Pair[]) =>
    read(key, pairsSignature(pairs))?.at(-1)?.[0] ?? null;

/** Llave de eliminación directa: guarda ganadores por ronda y los persiste en el navegador. */
export function useKnockout(
    storageKey: string,
    pairs: Pair[],
    /** Sortea quién pasa: true si gana el primero */
    firstWins: (first: string, second: string, round: number) => boolean,
) {
    const sig = pairsSignature(pairs);
    const [state, setState] = useState<Saved>({ sig: '', winners: emptyWinners(pairs.length) });

    useEffect(() => {
        setState({ sig, winners: read(storageKey, sig) ?? emptyWinners(sig.split('|').length / 2) });
    }, [storageKey, sig]);

    const winners = useMemo(
        () => (state.sig === sig ? state.winners : emptyWinners(pairs.length)),
        [state, sig, pairs.length]);

    const save = useCallback((next: Winners) => {
        setState({ sig, winners: next });
        try { localStorage.setItem(storageKey, JSON.stringify({ sig, winners: next })); } catch { /* sin almacenamiento */ }
    }, [sig, storageKey]);

    const rounds: Pair[][] = winners.map((round, r) =>
        r === 0 ? pairs : round.map((_, i): Pair => [winners[r - 1][i * 2], winners[r - 1][i * 2 + 1]]));

    /** Elegir un ganador borra las rondas siguientes que dependían de ese cruce. */
    const pick = (round: number, index: number, id: string) => {
        if (winners[round][index] === id) return;
        const next = winners.map(w => [...w]);
        next[round][index] = id;
        for (let r = round + 1, i = index >> 1; r < next.length; r++, i >>= 1) next[r][i] = null;
        save(next);
    };

    /** Simula los cruces sin definir, hasta la ronda indicada inclusive. */
    const simulate = (lastRound = winners.length - 1) => {
        const next = winners.map(w => [...w]);
        for (let r = 0; r <= lastRound; r++) next[r].forEach((w, i) => {
            const [a, b] = r === 0 ? pairs[i] : [next[r - 1][i * 2], next[r - 1][i * 2 + 1]];
            if (!w && a && b) next[r][i] = firstWins(a, b, r) ? a : b;
        });
        save(next);
    };

    return { rounds, winners, champion: winners.at(-1)?.[0] ?? null, pick, simulate, reset: () => save(emptyWinners(pairs.length)) };
}
