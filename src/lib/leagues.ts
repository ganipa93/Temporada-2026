import type { LeagueId } from '@/lib/season';

export interface NavItem { id: string; path: string; label: string }

export interface LeagueConfig {
    id: LeagueId;
    /** Nombre corto, para las pestañas */
    label: string;
    title: string;
    subtitle: string;
    /** Liga en ESPN, para los resultados reales */
    espn: string;
    /** ESPN publica la planilla completa de cada partido (asistencias, tarjetas, quiénes jugaron) */
    fullSheets: boolean;
    home: string;
    stripe: string;
    nav: NavItem[];
}

export const LEAGUES: LeagueConfig[] = [
    {
        id: 'primera', label: 'Primera', title: 'Liga Profesional 2027', subtitle: 'Primera División de Argentina', espn: 'arg.1', fullSheets: true,
        home: '/apertura', stripe: 'linear-gradient(90deg, #4FC3F7 0%, #007ACC 50%, #C084FC 100%)',
        nav: [
            { id: 'apertura', path: '/apertura', label: 'Apertura' },
            { id: 'clausura', path: '/clausura', label: 'Clausura' },
            { id: 'copa', path: '/copa-argentina', label: 'Copa Argentina' },
            { id: 'annual', path: '/annual', label: 'Anual' },
            { id: 'promedios', path: '/promedios', label: 'Promedios' },
            { id: 'equipos', path: '/equipos', label: 'Equipos' },
        ],
    },
    {
        id: 'nacional-b', label: 'Primera Nacional', title: 'Primera Nacional 2027', subtitle: 'Segunda División de Argentina', espn: 'arg.2', fullSheets: true,
        home: '/nacional', stripe: 'linear-gradient(90deg, #34D399 0%, #059669 50%, #10B981 100%)',
        nav: [
            { id: 'torneo', path: '/nacional', label: 'Torneo' },
            { id: 'equipos', path: '/nacional/equipos', label: 'Equipos' },
        ],
    },
    {
        id: 'b-metro', label: 'B Metro', title: 'B Metropolitana 2027', subtitle: 'Tercera División de Argentina', espn: 'arg.3', fullSheets: false,
        home: '/b-metro', stripe: 'linear-gradient(90deg, #FBBF24 0%, #D97706 50%, #B45309 100%)',
        nav: [
            { id: 'torneo', path: '/b-metro', label: 'Torneo' },
            { id: 'equipos', path: '/b-metro/equipos', label: 'Equipos' },
        ],
    },
];

export const leagueOfPath = (path: string): LeagueId =>
    LEAGUES.find(l => l.id !== 'primera' && (path === l.home || path.startsWith(`${l.home}/`)))?.id ?? 'primera';

export const leagueConfig = (id: LeagueId) => LEAGUES.find(l => l.id === id)!;
