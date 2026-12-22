/**
 * Genera src/lib/data/primera/official_fixture.json (temporada 2027).
 * Fuente: sorteo oficial AFA, 22/12/2026
 * https://www.afa.com.ar/es/posts/sorteo-de-la-liga-profesional-2027
 * El último partido de cada fecha es el clásico / emparejamiento.
 * Uso: node scripts/buildFixturePrimera2027.mjs
 */
import { writeFileSync } from 'node:fs';

const IDS = {
    'Argentinos': 'argentinos', 'Gimnasia (Mza.)': 'gimnasia-m', 'Racing': 'racing', 'Godoy Cruz': 'godoy-cruz',
    'River': 'river', 'Gimnasia': 'gimnasia-lp', 'Unión': 'union', 'Belgrano': 'belgrano', 'Lanús': 'lanus',
    'San Lorenzo': 'san-lorenzo', "Newell's": 'newells', 'Barracas Central': 'barracas', 'Central Córdoba': 'central-cba',
    'Defensa y Justicia': 'defensa', 'Ind. Rivadavia Mza.': 'ind-rivadavia', 'Platense': 'platense',
    'Deportivo Madryn': 'madryn', 'Independiente': 'independiente', 'Estudiantes': 'estudiantes', 'Boca': 'boca',
    'Talleres': 'talleres', 'Instituto': 'instituto', 'Huracán': 'huracan', 'Banfield': 'banfield',
    'Deportivo Riestra': 'riestra', 'Rosario Central': 'rosario', 'Sarmiento': 'sarmiento',
    'Atlético Tucumán': 'atletico', 'Tigre': 'tigre', 'Vélez': 'velez',
};

const APERTURA = [
    ['2027-01-24', "Argentinos-Gimnasia (Mza.); Racing-Godoy Cruz; River-Gimnasia; Unión-Belgrano; Lanús-San Lorenzo; Newell's-Barracas Central; Central Córdoba-Defensa y Justicia; Ind. Rivadavia Mza.-Platense; Deportivo Madryn-Independiente; Estudiantes-Boca; Talleres-Instituto; Huracán-Banfield; Deportivo Riestra-Rosario Central; Sarmiento-Atlético Tucumán; Tigre-Vélez"],
    ['2027-01-31', "Defensa y Justicia-Newell's; Barracas Central-Lanús; San Lorenzo-Unión; Belgrano-River; Gimnasia-Racing; Godoy Cruz-Argentinos; Gimnasia (Mza.)-Tigre; Rosario Central-Sarmiento; Banfield-Deportivo Riestra; Instituto-Huracán; Boca-Talleres; Independiente-Estudiantes; Platense-Deportivo Madryn; Vélez-Ind. Rivadavia Mza.; Atlético Tucumán-Central Córdoba"],
    ['2027-02-07', "Tigre-Godoy Cruz; Argentinos-Gimnasia; Racing-Belgrano; Boca-San Lorenzo; Unión-Barracas Central; Lanús-Defensa y Justicia; Newell's-Central Córdoba; Deportivo Madryn-Vélez; Estudiantes-Platense; Talleres-Independiente; Huracán-River; Deportivo Riestra-Instituto; Sarmiento-Banfield; Rosario Central-Atlético Tucumán; Gimnasia (Mza.)-Ind. Rivadavia Mza."],
    ['2027-02-14', "Central Córdoba-Lanús; Defensa y Justicia-Unión; Barracas Central-Boca; San Lorenzo-Racing; Belgrano-Argentinos; Gimnasia-Tigre; Godoy Cruz-Gimnasia (Mza.); Banfield-Atlético Tucumán; Instituto-Sarmiento; River-Deportivo Riestra; Independiente-Huracán; Platense-Talleres; Vélez-Estudiantes; Ind. Rivadavia Mza.-Deportivo Madryn; Newell's-Rosario Central"],
    ['2027-02-21', "Gimnasia (Mza.)-Gimnasia; Tigre-Belgrano; Argentinos-San Lorenzo; Racing-Barracas Central; River-Defensa y Justicia; Unión-Central Córdoba; Lanús-Newell's; Estudiantes-Ind. Rivadavia Mza.; Talleres-Vélez; Huracán-Platense; Deportivo Riestra-Independiente; Sarmiento-Boca; Atlético Tucumán-Instituto; Rosario Central-Banfield; Godoy Cruz-Deportivo Madryn"],
    ['2027-02-28', "Newell's-Unión; Central Córdoba-River; Defensa y Justicia-Racing; Barracas Central-Argentinos; San Lorenzo-Tigre; Belgrano-Gimnasia (Mza.); Gimnasia-Godoy Cruz; Instituto-Rosario Central; Boca-Atlético Tucumán; Independiente-Sarmiento; Platense-Deportivo Riestra; Vélez-Huracán; Ind. Rivadavia Mza.-Talleres; Deportivo Madryn-Estudiantes; Lanús-Banfield"],
    ['2027-03-07', "Godoy Cruz-Belgrano; Gimnasia (Mza.)-San Lorenzo; Tigre-Barracas Central; Argentinos-Defensa y Justicia; Racing-Central Córdoba; Boca-Newell's; Unión-Lanús; Talleres-Deportivo Madryn; Huracán-Ind. Rivadavia Mza.; Deportivo Riestra-Vélez; Sarmiento-Platense; Atlético Tucumán-Independiente; Rosario Central-River; Banfield-Instituto; Gimnasia-Estudiantes"],
    ['2027-03-14', "Lanús-Boca; Newell's-Racing; Central Córdoba-Argentinos; Defensa y Justicia-Tigre; Barracas Central-Gimnasia (Mza.); San Lorenzo-Godoy Cruz; Belgrano-Gimnasia; River-Banfield; Independiente-Rosario Central; Platense-Atlético Tucumán; Vélez-Sarmiento; Ind. Rivadavia Mza.-Deportivo Riestra; Deportivo Madryn-Huracán; Estudiantes-Talleres; Unión-Instituto"],
    ['2027-03-21', "Gimnasia-San Lorenzo; Godoy Cruz-Barracas Central; Gimnasia (Mza.)-Defensa y Justicia; Tigre-Central Córdoba; Argentinos-Newell's; Racing-Lanús; River-Unión; Huracán-Estudiantes; Deportivo Riestra-Deportivo Madryn; Sarmiento-Ind. Rivadavia Mza.; Atlético Tucumán-Vélez; Rosario Central-Platense; Banfield-Independiente; Instituto-Boca; Belgrano-Talleres"],
    ['2027-04-04', "Unión-Racing; Lanús-Argentinos; Newell's-Tigre; Central Córdoba-Gimnasia (Mza.); Defensa y Justicia-Godoy Cruz; Barracas Central-Gimnasia; San Lorenzo-Belgrano; Independiente-Instituto; Platense-Banfield; Vélez-Rosario Central; Ind. Rivadavia Mza.-Atlético Tucumán; Deportivo Madryn-Sarmiento; Estudiantes-Deportivo Riestra; Talleres-Huracán; Boca-River"],
    ['2027-04-11', "Belgrano-Barracas Central; Gimnasia-Defensa y Justicia; Godoy Cruz-Central Córdoba; Gimnasia (Mza.)-Newell's; Tigre-Lanús; Argentinos-Unión; Racing-River; Deportivo Riestra-Talleres; Sarmiento-Estudiantes; Atlético Tucumán-Deportivo Madryn; Rosario Central-Ind. Rivadavia Mza.; Banfield-Vélez; Instituto-Platense; Boca-Independiente; San Lorenzo-Huracán"],
    ['2027-04-18', "River-Argentinos; Unión-Tigre; Lanús-Gimnasia (Mza.); Newell's-Godoy Cruz; Central Córdoba-Gimnasia; Defensa y Justicia-Belgrano; Barracas Central-San Lorenzo; Platense-Boca; Vélez-Instituto; Ind. Rivadavia Mza.-Banfield; Deportivo Madryn-Rosario Central; Estudiantes-Atlético Tucumán; Talleres-Sarmiento; Huracán-Deportivo Riestra; Racing-Independiente"],
    ['2027-04-25', "San Lorenzo-Defensa y Justicia; Belgrano-Central Córdoba; Gimnasia-Newell's; Godoy Cruz-Lanús; Gimnasia (Mza.)-Unión; Tigre-River; Argentinos-Racing; Sarmiento-Huracán; Atlético Tucumán-Talleres; Rosario Central-Estudiantes; Banfield-Deportivo Madryn; Instituto-Ind. Rivadavia Mza.; Boca-Vélez; Independiente-Platense; Barracas Central-Deportivo Riestra"],
    ['2027-05-02', "Racing-Tigre; River-Gimnasia (Mza.); Unión-Godoy Cruz; Lanús-Gimnasia; Newell's-Belgrano; Central Córdoba-San Lorenzo; Defensa y Justicia-Barracas Central; Vélez-Independiente; Ind. Rivadavia Mza.-Boca; Deportivo Madryn-Instituto; Estudiantes-Banfield; Talleres-Rosario Central; Huracán-Atlético Tucumán; Deportivo Riestra-Sarmiento; Argentinos-Platense"],
    ['2027-05-09', "Barracas Central-Central Córdoba; San Lorenzo-Newell's; Talleres-Lanús; Gimnasia-Unión; Godoy Cruz-River; Gimnasia (Mza.)-Racing; Tigre-Argentinos; Atlético Tucumán-Deportivo Riestra; Rosario Central-Huracán; Banfield-Belgrano; Instituto-Estudiantes; Boca-Deportivo Madryn; Independiente-Ind. Rivadavia Mza.; Platense-Vélez; Sarmiento-Defensa y Justicia"],
];

const CLAUSURA = [
    ['2027-07-04', "Ind. Rivadavia Mza.-Argentinos; Deportivo Madryn-Racing; Estudiantes-River; Talleres-Unión; Huracán-Lanús; Deportivo Riestra-Newell's; Sarmiento-Central Córdoba; Platense-Gimnasia (Mza.); Independiente-Godoy Cruz; Boca-Gimnasia; Instituto-Belgrano; Banfield-San Lorenzo; Rosario Central-Barracas Central; Atlético Tucumán-Defensa y Justicia; Vélez-Tigre"],
    ['2027-07-11', "Newell's-Sarmiento; Lanús-Deportivo Riestra; Unión-Huracán; River-Talleres; Racing-Estudiantes; Argentinos-Deportivo Madryn; Tigre-Ind. Rivadavia Mza.; Defensa y Justicia-Rosario Central; Barracas Central-Banfield; San Lorenzo-Instituto; Belgrano-Boca; Gimnasia-Independiente; Godoy Cruz-Platense; Gimnasia (Mza.)-Vélez; Central Córdoba-Atlético Tucumán"],
    ['2027-07-18', "Deportivo Madryn-Tigre; Estudiantes-Argentinos; Talleres-Racing; Huracán-Boca; Deportivo Riestra-Unión; Sarmiento-Lanús; Atlético Tucumán-Newell's; Vélez-Godoy Cruz; Platense-Gimnasia; Independiente-Belgrano; River-San Lorenzo; Instituto-Barracas Central; Banfield-Defensa y Justicia; Central Córdoba-Rosario Central; Ind. Rivadavia Mza.-Gimnasia (Mza.)"],
    ['2027-07-25', "Lanús-Atlético Tucumán; Unión-Sarmiento; Boca-Deportivo Riestra; Racing-Huracán; Argentinos-Talleres; Tigre-Estudiantes; Gimnasia (Mza.)-Deportivo Madryn; Central Córdoba-Banfield; Defensa y Justicia-Instituto; Barracas Central-River; San Lorenzo-Independiente; Belgrano-Platense; Gimnasia-Vélez; Godoy Cruz-Ind. Rivadavia Mza.; Rosario Central-Newell's"],
    ['2027-08-01', "Estudiantes-Gimnasia (Mza.); Talleres-Tigre; Huracán-Argentinos; Deportivo Riestra-Racing; Sarmiento-River; Atlético Tucumán-Unión; Lanús-Rosario Central; Ind. Rivadavia Mza.-Gimnasia; Vélez-Belgrano; Platense-San Lorenzo; Independiente-Barracas Central; Boca-Defensa y Justicia; Instituto-Central Córdoba; Newell's-Banfield; Deportivo Madryn-Godoy Cruz"],
    ['2027-08-15', "Unión-Rosario Central; River-Atlético Tucumán; Racing-Sarmiento; Argentinos-Deportivo Riestra; Tigre-Huracán; Gimnasia (Mza.)-Talleres; Godoy Cruz-Estudiantes; Newell's-Instituto; Central Córdoba-Boca; Defensa y Justicia-Independiente; Barracas Central-Platense; San Lorenzo-Vélez; Belgrano-Ind. Rivadavia Mza.; Gimnasia-Deportivo Madryn; Banfield-Lanús"],
    ['2027-08-22', "Talleres-Godoy Cruz; Huracán-Gimnasia (Mza.); Deportivo Riestra-Tigre; Sarmiento-Argentinos; Atlético Tucumán-Racing; Rosario Central-Boca; Banfield-Unión; Deportivo Madryn-Belgrano; Ind. Rivadavia Mza.-San Lorenzo; Vélez-Barracas Central; Platense-Defensa y Justicia; Independiente-Central Córdoba; River-Newell's; Instituto-Lanús; Estudiantes-Gimnasia"],
    ['2027-08-29', "Boca-Banfield; Racing-Rosario Central; Argentinos-Atlético Tucumán; Tigre-Sarmiento; Gimnasia (Mza.)-Deportivo Riestra; Godoy Cruz-Huracán; Gimnasia-Talleres; Lanús-River; Newell's-Independiente; Central Córdoba-Platense; Defensa y Justicia-Vélez; Barracas Central-Ind. Rivadavia Mza.; San Lorenzo-Deportivo Madryn; Belgrano-Estudiantes; Instituto-Unión"],
    ['2027-09-05', "Huracán-Gimnasia; Deportivo Riestra-Godoy Cruz; Sarmiento-Gimnasia (Mza.); Atlético Tucumán-Tigre; Rosario Central-Argentinos; Banfield-Racing; River-Instituto; Estudiantes-San Lorenzo; Deportivo Madryn-Barracas Central; Ind. Rivadavia Mza.-Defensa y Justicia; Vélez-Central Córdoba; Platense-Newell's; Independiente-Lanús; Unión-Boca; Talleres-Belgrano"],
    ['2027-09-12', "Racing-Instituto; Argentinos-Banfield; Tigre-Rosario Central; Gimnasia (Mza.)-Atlético Tucumán; Godoy Cruz-Sarmiento; Gimnasia-Deportivo Riestra; Belgrano-Huracán; Unión-Independiente; Lanús-Platense; Newell's-Vélez; Central Córdoba-Ind. Rivadavia Mza.; Defensa y Justicia-Deportivo Madryn; Barracas Central-Estudiantes; San Lorenzo-Talleres; River-Boca"],
    ['2027-09-19', "Deportivo Riestra-Belgrano; Sarmiento-Gimnasia; Atlético Tucumán-Godoy Cruz; Rosario Central-Gimnasia (Mza.); Banfield-Tigre; Instituto-Argentinos; Boca-Racing; Talleres-Barracas Central; Estudiantes-Defensa y Justicia; Deportivo Madryn-Central Córdoba; Ind. Rivadavia Mza.-Newell's; Vélez-Lanús; Platense-Unión; Independiente-River; Huracán-San Lorenzo"],
    ['2027-10-10', "Argentinos-Boca; Tigre-Instituto; Gimnasia (Mza.)-Banfield; Godoy Cruz-Rosario Central; Gimnasia-Atlético Tucumán; Belgrano-Sarmiento; San Lorenzo-Deportivo Riestra; River-Platense; Unión-Vélez; Lanús-Ind. Rivadavia Mza.; Newell's-Deportivo Madryn; Central Córdoba-Estudiantes; Defensa y Justicia-Talleres; Barracas Central-Huracán; Independiente-Racing"],
    ['2027-10-17', "Sarmiento-San Lorenzo; Atlético Tucumán-Belgrano; Rosario Central-Gimnasia; Banfield-Godoy Cruz; Instituto-Gimnasia (Mza.); Boca-Tigre; Argentinos-Independiente; Huracán-Defensa y Justicia; Talleres-Central Córdoba; Estudiantes-Newell's; Deportivo Madryn-Lanús; Ind. Rivadavia Mza.-Unión; Vélez-River; Racing-Platense; Deportivo Riestra-Barracas Central"],
    ['2027-10-31', "Tigre-Independiente; Gimnasia (Mza.)-Boca; Godoy Cruz-Instituto; Gimnasia-Banfield; Belgrano-Rosario Central; San Lorenzo-Atlético Tucumán; Barracas Central-Sarmiento; Racing-Vélez; River-Ind. Rivadavia Mza.; Unión-Deportivo Madryn; Lanús-Estudiantes; Newell's-Talleres; Central Córdoba-Huracán; Defensa y Justicia-Deportivo Riestra; Platense-Argentinos"],
    ['2027-11-07', "Atlético Tucumán-Barracas Central; Rosario Central-San Lorenzo; Banfield-Talleres; Instituto-Gimnasia; Boca-Godoy Cruz; Independiente-Gimnasia (Mza.); Platense-Tigre; Deportivo Riestra-Central Córdoba; Huracán-Newell's; Belgrano-Lanús; Estudiantes-Unión; Deportivo Madryn-River; Ind. Rivadavia Mza.-Racing; Vélez-Argentinos; Defensa y Justicia-Sarmiento"],
];

const build = (tournament, prefix, rounds) => rounds.flatMap(([date, line], r) =>
    line.split(';').map((pair, i, all) => {
        const [h, a] = pair.trim().split('-').map(s => IDS[s.trim()]);
        if (!h || !a) throw new Error(`Equipo desconocido: "${pair}" (${tournament} F${r + 1})`);
        return {
            id: `${prefix}${String(r + 1).padStart(2, '0')}${String(i + 1).padStart(2, '0')}`,
            date, round: r + 1, tournament, homeTeamId: h, awayTeamId: a,
            homeScore: null, awayScore: null, isPlayed: false,
            ...(i === all.length - 1 ? { isClasico: true } : {}),
        };
    }));

const matches = [...build('apertura', 1, APERTURA), ...build('clausura', 2, CLAUSURA)];

// ── Validación ──
const errors = [];
const ids = Object.values(IDS);
const pairs = new Map();
for (const t of ['apertura', 'clausura']) for (let r = 1; r <= 15; r++) {
    const seen = matches.filter(m => m.tournament === t && m.round === r).flatMap(m => [m.homeTeamId, m.awayTeamId]);
    if (seen.length !== 30 || new Set(seen).size !== 30) {
        const dup = seen.filter((x, i) => seen.indexOf(x) !== i);
        errors.push(`${t} F${r}: repetidos ${dup}; faltan ${ids.filter(i => !seen.includes(i))}`);
    }
}
for (const m of matches) {
    const k = [m.homeTeamId, m.awayTeamId].sort().join('|');
    pairs.set(k, [...(pairs.get(k) ?? []), m]);
}
for (const [k, ms] of pairs) {
    const clasico = ms.some(m => m.isClasico);
    if (!clasico && ms.length !== 1) errors.push(`${k}: ${ms.length} partidos (${ms.map(m => m.tournament[0] + m.round)})`);
    if (clasico && (ms.length !== 2 || ms[0].homeTeamId === ms[1].homeTeamId)) errors.push(`clásico ${k} mal armado`);
}
if (pairs.size !== 435) errors.push(`cruces distintos: ${pairs.size}, esperados 435`);
for (const id of ids) {
    const h = matches.filter(m => m.homeTeamId === id).length;
    if (h !== 15) errors.push(`${id}: ${h} de local`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

writeFileSync(new URL('../src/lib/data/primera/official_fixture.json', import.meta.url), JSON.stringify(matches, null, 1) + '\n');
console.log(`OK: ${matches.length} partidos, ${pairs.size} cruces.`);
