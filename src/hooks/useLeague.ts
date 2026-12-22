'use client';

import { usePathname } from 'next/navigation';
import { leagueOfPath } from '@/lib/leagues';

/** La categoría sale de la dirección: así cada una tiene su link y se ve bien al recargar. */
export const useLeague = () => ({ league: leagueOfPath(usePathname()) });
