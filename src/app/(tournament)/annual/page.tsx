'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTournament } from '@/hooks/useTournament';
import { readChampion } from '@/hooks/useKnockout';
import { AnnualTable } from '@/components/AnnualTable';
import { seedPairs } from '@/components/PrimeraBracket';
import { COPA_PAIRS } from '@/lib/data/copa-argentina';
import { PLAYOFF_SPOTS, STORAGE } from '@/lib/season';

export default function AnnualPage() {
    const { getCombinedStats, getStandings, matches } = useTournament();
    const [champions, setChampions] = useState<(string | null)[]>([]);

    // We useMemo to avoid recalculating the combined stats on every render unnecessarily
    const annualTeams = useMemo(() => getCombinedStats(), [matches]);

    // Campeones ya definidos en las llaves simuladas (solo con la fase regular completa)
    useEffect(() => {
        const semester = (t: 'apertura' | 'clausura') => {
            const ms = matches.filter(m => m.tournament === t);
            if (!ms.length || ms.some(m => !m.isPlayed)) return null;
            return readChampion(STORAGE[t], seedPairs(getStandings(t).A.slice(0, PLAYOFF_SPOTS)));
        };
        setChampions([semester('apertura'), semester('clausura'), readChampion(STORAGE.copa, COPA_PAIRS)]);
    }, [matches]);

    return <AnnualTable teams={annualTeams} champions={champions} />;
}
