import { useQuery } from '@tanstack/react-query';
import type { Athletes } from '@/lib/playerStats';
import type { RealResult } from '@/lib/results';
import type { LeagueId } from '@/lib/season';

export interface ResultsResponse { updatedAt: string; results: RealResult[]; athletes: Athletes }

/** Resultados reales de la categoría; se vuelven a pedir cada 5 minutos con la página abierta. */
export const useRealResults = (league: LeagueId) => useQuery({
    queryKey: ['results', league],
    queryFn: async (): Promise<ResultsResponse> => {
        const res = await fetch(`/api/results/${league}`);
        if (!res.ok) throw new Error('Sin resultados');
        return res.json();
    },
    staleTime: 5 * 60_000,
    refetchInterval: 5 * 60_000,
});
