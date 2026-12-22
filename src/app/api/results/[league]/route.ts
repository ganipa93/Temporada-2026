import { NextResponse } from 'next/server';
import { LEAGUES } from '@/lib/leagues';
import type { RealResult } from '@/lib/results';
import { SEASON } from '@/lib/season';

interface EspnEvent {
    date: string;
    season?: { slug?: string };
    status: { type: { name: string; completed: boolean } };
    competitions: { timeValid?: boolean; competitors: { homeAway: string; score?: string; team: { id: string } }[] }[];
}

/** Solo la fase regular: las llaves tienen otros nombres (apertura---final, torneo-reducido...). */
const REGULAR = /^(torneo-(apertura|clausura)|regular-season)$/;
const FINISHED = /^STATUS_(FULL_TIME|FINAL)/;

async function fetchMonth(league: string, month: number): Promise<EspnEvent[]> {
    const dates = `${SEASON}${String(month).padStart(2, '0')}`;
    const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${league}/scoreboard?limit=500&dates=${dates}`, {
        cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`ESPN ${res.status}`);
    return (await res.json()).events ?? [];
}

export async function GET(_: Request, { params }: { params: Promise<{ league: string }> }) {
    const { league } = await params;
    const config = LEAGUES.find(l => l.id === league);
    if (!config) return NextResponse.json({ error: 'Categoría desconocida' }, { status: 404 });

    // Desde enero hasta el mes que viene
    const now = new Date();
    const last = now.getUTCFullYear() < SEASON ? 2 : now.getUTCFullYear() > SEASON ? 12 : Math.min(12, now.getUTCMonth() + 2);
    try {
        // Si falla un mes se descarta todo: los cruces se ordenan por fecha y un hueco los correría
        const months = await Promise.all(Array.from({ length: last }, (_, i) => fetchMonth(config.espn, i + 1)));
        const results = months.flat()
            .filter(e => REGULAR.test(e.season?.slug ?? ''))
            .flatMap((e): RealResult[] => {
                const c = e.competitions[0];
                const home = c?.competitors.find(x => x.homeAway === 'home');
                const away = c?.competitors.find(x => x.homeAway === 'away');
                if (!home || !away) return [];
                const done = e.status.type.completed && FINISHED.test(e.status.type.name);
                return [{
                    home: Number(home.team.id), away: Number(away.team.id),
                    score: done ? [Number(home.score), Number(away.score)] : null,
                    date: e.date, timed: c.timeValid === true,
                }];
            });
        return NextResponse.json(
            { updatedAt: now.toISOString(), results },
            { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' } },
        );
    } catch {
        return NextResponse.json({ error: 'No se pudieron leer los resultados' }, { status: 502 });
    }
}
