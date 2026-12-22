import { TEAMS } from '@/lib/data/primera/teams';
import type { Pair } from '@/hooks/useKnockout';

/** Copa Argentina 2027: 32avos de final, en orden de llave (sorteo del 22/12/2026). */
export interface CopaTeam { id: string; name: string; logo?: string }

const espn = (id: number) => `https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`;

// [id en Primera o nombre, rival, logo ESPN del rival si está disponible]
const DRAW: [string, string, number?][] = [
    // Llave 1
    ['san-lorenzo', 'Kimberley (Mar del Plata)'],
    ['instituto', 'Deportivo Morón', 10154],
    ['velez', 'San Martín (Formosa)'],
    ['rosario', 'Douglas Haig'],
    ['lanus', 'Olimpo'],
    ['defensa', 'Colón (Santa Fe)', 7],
    ['riestra', 'Gimnasia (Jujuy)', 5263],
    ['platense', 'Berazategui'],
    ['racing', 'Cipolletti'],
    ['gimnasia-m', 'Midland', 10109],
    ['sarmiento', 'Deportivo Maipú', 11978],
    ['gimnasia-lp', 'Excursionistas', 10054],
    ['belgrano', 'Sacachispas'],
    ['union', 'Temperley', 10162],
    ['central-cba', 'Camioneros', 18662],
    ['river', 'Sol de América (Formosa)'],
    // Llave 2
    ['boca', 'Atenas (Río Cuarto)'],
    ['atletico', 'Ciudad de Bolívar', 21799],
    ['godoy-cruz', 'Colegiales', 10149],
    ['talleres', 'Luján'],
    ['estudiantes', 'Arsenal', 2635],
    ['Aldosivi', 'Almirante Brown', 9740],
    ['ind-rivadavia', 'Tristán Suárez', 10163],
    ['independiente', 'Defensores (Villa Ramallo)'],
    ['argentinos', 'Sportivo Italiano', 17703],
    ['barracas', 'Atlanta', 10146],
    ['madryn', 'Gimnasia y Tiro (Salta)', 10743],
    ['banfield', 'Talleres (Remedios de Escalada)', 10161],
    ['newells', 'Cañuelas'],
    ['tigre', 'Alvarado (Mar del Plata)'],
    ['Estudiantes (RC)', 'Ferro Carril Oeste', 9743],
    ['huracan', 'Gimnasia (Chivilcoy)'],
];

const EXTRA_LOGOS: Record<string, number> = { 'Aldosivi': 9739, 'Estudiantes (RC)': 19685 };

const teams: Record<string, CopaTeam> = {};
export const COPA_PAIRS: Pair[] = DRAW.map(([a, b, logo]) => {
    const primera = TEAMS.find(t => t.id === a);
    teams[a] = primera
        ? { id: a, name: primera.name, logo: primera.logo }
        : { id: a, name: a, logo: EXTRA_LOGOS[a] ? espn(EXTRA_LOGOS[a]) : undefined };
    teams[b] = { id: b, name: b, logo: logo ? espn(logo) : undefined };
    return [a, b];
});
export const COPA_TEAMS = teams;
