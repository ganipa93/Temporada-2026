import { unstable_cache } from 'next/cache';
import { NextResponse } from 'next/server';
import { LEAGUES } from '@/lib/leagues';
import { emptySide, type Athletes, type MatchPlayers } from '@/lib/playerStats';
import type { RealResult } from '@/lib/results';
import { SEASON } from '@/lib/season';

export const maxDuration = 30;

interface EspnAthlete { id: string; displayName: string; position?: string | { abbreviation?: string } }
interface EspnEvent {
    id: string;
    date: string;
    season?: { slug?: string };
    status: { type: { name: string; completed: boolean } };
    competitions: {
        timeValid?: boolean;
        competitors: { homeAway: string; score?: string; team: { id: string } }[];
        details?: {
            scoringPlay?: boolean; ownGoal?: boolean; shootout?: boolean; yellowCard?: boolean; redCard?: boolean;
            team?: { id: string }; athletesInvolved?: EspnAthlete[];
        }[];
    }[];
}
interface EspnSummary {
    rosters?: {
        homeAway: string;
        roster?: {
            starter?: boolean; subbedIn?: boolean; athlete: EspnAthlete;
            position?: { abbreviation?: string }; stats?: { name: string; value?: number }[];
        }[];
    }[];
}
/** Planilla de un partido y los nombres de quienes aparecen */
interface Sheet { players: MatchPlayers; athletes: Athletes }

const API = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
/** Solo la fase regular: las llaves tienen otros nombres (apertura---final, torneo-reducido...). */
const REGULAR = /^(torneo-(apertura|clausura)|regular-season)$/;
const FINISHED = /^STATUS_(FULL_TIME|FINAL)/;
/** Tiempo para bajar planillas nuevas en un pedido; las que falten entran en el siguiente. */
const SHEETS_BUDGET_MS = 9_000;
const PARALLEL = 12;

const positionOf = (code = ''): Athletes[string][1] => {
    if (code === 'G') return 'GK';
    if (/^(CD|LB|RB|D|SW|LWB|RWB)/.test(code)) return 'DEF';
    if (/^(F|[LR]?CF|LF|RF)/.test(code)) return 'FWD';
    return /^(M|[A-Z]*M(-|$))/.test(code) ? 'MID' : 'ND';
};

async function getJson<T>(path: string): Promise<T> {
    const res = await fetch(`${API}/${path}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`ESPN ${res.status}`);
    return res.json();
}

const fetchMonth = async (league: string, month: number) =>
    (await getJson<{ events?: EspnEvent[] }>(
        `${league}/scoreboard?limit=500&dates=${SEASON}${String(month).padStart(2, '0')}`)).events ?? [];

/** Planilla completa: goles, asistencias, tarjetas y quiénes jugaron. null si ESPN no publicó los planteles. */
async function fetchSheet(league: string, eventId: string): Promise<Sheet | null> {
    const { rosters = [] } = await getJson<EspnSummary>(`${league}/summary?event=${eventId}`);
    if (rosters.length !== 2 || rosters.some(r => !r.roster?.length)) return null;
    const sheet: Sheet = { players: { home: emptySide(), away: emptySide() }, athletes: {} };
    for (const { homeAway, roster = [] } of rosters) {
        const side = sheet.players[homeAway === 'home' ? 'home' : 'away'];
        side.played = [];
        for (const p of roster) {
            const { id, displayName } = p.athlete;
            const times = (name: string) => Array<string>(Number(p.stats?.find(s => s.name === name)?.value) || 0).fill(id);
            const rows = [times('totalGoals'), times('goalAssists'), times('yellowCards'), times('redCards')];
            const played = p.starter || p.subbedIn;
            if (!played && rows.every(r => !r.length)) continue;
            side.goals.push(...rows[0]);
            side.assists.push(...rows[1]);
            side.yellow.push(...rows[2]);
            side.red.push(...rows[3]);
            if (played) side.played.push(id);
            sheet.athletes[id] = [displayName, positionOf(p.position?.abbreviation)];
        }
    }
    return sheet;
}

/** Los partidos viejos ya no cambian; los de los últimos dos días se revisan cada media hora. */
const cachedSheet = (league: string, e: EspnEvent) => {
    const recent = Date.now() - Date.parse(e.date) < 48 * 3_600_000;
    return unstable_cache(() => fetchSheet(league, e.id), ['sheet-v1', league, e.id, recent ? 'recent' : 'final'],
        { revalidate: recent ? 1800 : false })();
};

/** Lo que trae el listado general: goles y tarjetas, sin asistencias ni presencias. */
function basicSheet(e: EspnEvent, homeId: string): Sheet | null {
    const details = e.competitions[0].details ?? [];
    if (!details.length) return null;
    const sheet: Sheet = { players: { home: { ...emptySide(), played: [] }, away: { ...emptySide(), played: [] } }, athletes: {} };
    for (const d of details) {
        const a = d.athletesInvolved?.[0];
        if (!a || !d.team) continue;
        const side = sheet.players[d.team.id === homeId ? 'home' : 'away'];
        if (d.scoringPlay && !d.ownGoal && !d.shootout) side.goals.push(a.id);
        else if (d.redCard) side.red.push(a.id);
        else if (d.yellowCard) side.yellow.push(a.id);
        else continue;
        sheet.athletes[a.id] = [a.displayName, positionOf(typeof a.position === 'string' ? a.position : a.position?.abbreviation)];
    }
    return sheet;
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
        const events = months.flat().filter(e => REGULAR.test(e.season?.slug ?? ''));
        const isDone = (e: EspnEvent) => e.status.type.completed && FINISHED.test(e.status.type.name);

        const sheets = new Map<string, Sheet | null>();
        const queue = config.fullSheets ? events.filter(isDone) : [];
        const deadline = Date.now() + SHEETS_BUDGET_MS;
        await Promise.all(Array.from({ length: PARALLEL }, async () => {
            for (let e = queue.shift(); e && Date.now() < deadline; e = queue.shift()) {
                const event = e;
                sheets.set(event.id, await cachedSheet(config.espn, event).catch(() => null));
            }
        }));

        const athletes: Athletes = {};
        let pending = 0;
        const results = events.flatMap((e): RealResult[] => {
            const c = e.competitions[0];
            const home = c?.competitors.find(x => x.homeAway === 'home');
            const away = c?.competitors.find(x => x.homeAway === 'away');
            if (!home || !away) return [];
            const done = isDone(e);
            if (done && config.fullSheets && !sheets.has(e.id)) pending++;
            const sheet = done ? sheets.get(e.id) ?? basicSheet(e, home.team.id) : null;
            // Los suplentes vienen sin puesto: no pisan el que ya se conoce
            for (const [id, a] of Object.entries(sheet?.athletes ?? {})) if (a[1] !== 'ND' || !athletes[id]) athletes[id] = a;
            return [{
                home: Number(home.team.id), away: Number(away.team.id),
                score: done ? [Number(home.score), Number(away.score)] : null,
                date: e.date, timed: c.timeValid === true,
                ...(sheet ? { players: sheet.players } : {}),
            }];
        });
        return NextResponse.json(
            { updatedAt: now.toISOString(), results, athletes },
            { headers: { 'Cache-Control': `public, s-maxage=${pending ? 15 : 300}, stale-while-revalidate=3600` } },
        );
    } catch {
        return NextResponse.json({ error: 'No se pudieron leer los resultados' }, { status: 502 });
    }
}
