'use client';

import { useTournament } from '@/hooks/useTournament';
import { TeamsView } from '@/components/TeamsView';

export function TeamsPage() {
    const { getCombinedStats } = useTournament();
    return <TeamsView teams={getCombinedStats()} />;
}
