/**
 * Genera src/lib/data/nacional-b/official_fixture.json (Primera Nacional 2027).
 * Sorteo AFA 22/12/2026. Fechas 1-6 y 8-17: vermouth-deportivo.com.ar
 * Fecha 18: deducida. Son los 9 cruces que faltan en cada zona, con la localía que sigue la alternancia.
 * Fecha 7: interzonal, igual que en 2026 (nuevodiarioweb.com.ar, unosantafe.com.ar, diariocastellanos.com.ar).
 *   La localía de la fecha 7 no está confirmada, y los cruces de PROVISORIOS tampoco.
 * Fechas 19-36: segunda rueda con localía invertida.
 * Uso: node scripts/buildFixtureNacional2027.mjs
 */
import { writeFileSync } from 'node:fs';

const IDS = {
    "Ferro": 'arg.ferro_carril_oeste',
    "Chaco For Ever": 'arg.chaco_for_ever',
    "Arsenal": 'arg.arsenal_de_sarandi',
    "Quilmes": 'arg.quilmes',
    "Patronato": 'arg.patronato',
    "Central Norte": 'arg.central_norte',
    "San Martín SJ": 'arg.san_martin_de_san_juan',
    "Almagro": 'arg.almagro',
    "Excursionistas": 'arg.excursionistas',
    "Deportivo Morón": 'arg.deportivo_morn',
    "All Boys": 'arg.all_boys',
    "Racing (CBA)": 'racing_de_cordoba',
    "Aldosivi": 'aldosivi',
    "Mitre SDE": 'arg.mitre_se',
    "Gimnasia (Jujuy)": 'arg.gimnasia_y_esgrima_de_jujuy',
    "Almirante Brown": 'arg.almirante_brown',
    "Temperley": 'arg.temperley',
    "Agropecuario": 'arg.agropecuario_argentino',
    "Ciudad Bolívar": 'ciudad_de_bolivar',
    "Los Andes": 'arg.los_andes',
    "Tristán Suárez": 'arg.tristn_surez',
    "San Martín (Tucumán)": 'san_martin_de_tucuman',
    "Cipolletti": 'cipolletti',
    "Atlético Rafaela": 'arg.atletico_rafaela',
    "Estudiantes RC": 'estudiantes-rc',
    "Defensores": 'arg.defensores_de_belgrano',
    "Estudiantes": 'estudiantes_de_caseros',
    "Colegiales": 'arg.colegiales',
    "Chacarita": 'arg.chacarita_juniors',
    "Deportivo Maipú": 'arg.deportivo_maip',
    "Gimnasia y Tiro": 'arg.gimnasia_y_trio',
    "Colón": 'arg.colon_de_santa_fe',
    "San Telmo": 'arg.san_telmo',
    "Midland": 'arg.midland',
    "San Martín (Formosa)": 'san_martin_de_formosa',
    "Atlanta": 'arg.atlanta',
};

const ZONA_A = {
    1: "Ferro-Chaco For Ever; Arsenal-Quilmes; Patronato-Central Norte; San Martín SJ-Almagro; Excursionistas-Deportivo Morón; All Boys-Racing (CBA); Aldosivi-Mitre SDE; Gimnasia (Jujuy)-Almirante Brown; Temperley-Agropecuario",
    2: "Temperley-Ferro; Agropecuario-Gimnasia (Jujuy); Almirante Brown-Aldosivi; Mitre SDE-All Boys; Racing (CBA)-Excursionistas; Deportivo Morón-San Martín SJ; Almagro-Patronato; Central Norte-Arsenal; Quilmes-Chaco For Ever",
    3: "Ferro-Quilmes; Chaco For Ever-Central Norte; Arsenal-Almagro; Patronato-Deportivo Morón; San Martín SJ-Racing (CBA); Excursionistas-Mitre SDE; All Boys-Almirante Brown; Aldosivi-Agropecuario; Gimnasia (Jujuy)-Temperley",
    4: "Gimnasia (Jujuy)-Ferro; Temperley-Aldosivi; Agropecuario-All Boys; Almirante Brown-Excursionistas; Mitre SDE-San Martín SJ; Racing (CBA)-Patronato; Deportivo Morón-Arsenal; Almagro-Chaco For Ever; Central Norte-Quilmes",
    5: "Ferro-Central Norte; Quilmes-Almagro; Chaco For Ever-Deportivo Morón; Arsenal-Racing (CBA); Patronato-Mitre SDE; San Martín SJ-Almirante Brown; Excursionistas-Agropecuario; All Boys-Temperley; Aldosivi-Gimnasia (Jujuy)",
    6: "Aldosivi-Ferro; Gimnasia (Jujuy)-All Boys; Temperley-Excursionistas; Agropecuario-San Martín SJ; Almirante Brown-Patronato; Mitre SDE-Arsenal; Racing (CBA)-Chaco For Ever; Deportivo Morón-Quilmes; Almagro-Central Norte",
    8: "Ferro-Almagro; Central Norte-Deportivo Morón; Quilmes-Racing (CBA); Chaco For Ever-Mitre SDE; Arsenal-Almirante Brown; Patronato-Agropecuario; San Martín SJ-Temperley; Excursionistas-Gimnasia (Jujuy); All Boys-Aldosivi",
    9: "All Boys-Ferro; Aldosivi-Excursionistas; Gimnasia (Jujuy)-San Martín SJ; Temperley-Patronato; Agropecuario-Arsenal; Almirante Brown-Chaco For Ever; Mitre SDE-Quilmes; Racing (CBA)-Central Norte; Deportivo Morón-Almagro",
    10: "Ferro-Deportivo Morón; Almagro-Racing (CBA); Central Norte-Mitre SDE; Quilmes-Almirante Brown; Chaco For Ever-Agropecuario; Arsenal-Temperley; Patronato-Gimnasia (Jujuy); San Martín SJ-Aldosivi; Excursionistas-All Boys",
    11: "Excursionistas-Ferro; All Boys-San Martín SJ; Aldosivi-Patronato; Gimnasia (Jujuy)-Arsenal; Temperley-Chaco For Ever; Agropecuario-Quilmes; Almirante Brown-Central Norte; Mitre SDE-Almagro; Racing (CBA)-Deportivo Morón",
    12: "Ferro-Racing (CBA); Deportivo Morón-Mitre SDE; Almagro-Almirante Brown; Central Norte-Agropecuario; Quilmes-Temperley; Chaco For Ever-Gimnasia (Jujuy); Arsenal-Aldosivi; Patronato-All Boys; San Martín SJ-Excursionistas",
    13: "San Martín SJ-Ferro; Excursionistas-Patronato; All Boys-Arsenal; Aldosivi-Chaco For Ever; Gimnasia (Jujuy)-Quilmes; Temperley-Central Norte; Agropecuario-Almagro; Almirante Brown-Deportivo Morón; Mitre SDE-Racing (CBA)",
    14: "Ferro-Mitre SDE; Racing (CBA)-Almirante Brown; Deportivo Morón-Agropecuario; Almagro-Temperley; Central Norte-Gimnasia (Jujuy); Quilmes-Aldosivi; Chaco For Ever-All Boys; Arsenal-Excursionistas; Patronato-San Martín SJ",
    15: "Patronato-Ferro; San Martín SJ-Arsenal; Excursionistas-Chaco For Ever; All Boys-Quilmes; Aldosivi-Central Norte; Gimnasia (Jujuy)-Almagro; Temperley-Deportivo Morón; Agropecuario-Racing (CBA); Almirante Brown-Mitre SDE",
    16: "Ferro-Almirante Brown; Mitre SDE-Agropecuario; Racing (CBA)-Temperley; Deportivo Morón-Gimnasia (Jujuy); Almagro-Aldosivi; Central Norte-All Boys; Quilmes-Excursionistas; Chaco For Ever-San Martín SJ; Arsenal-Patronato",
    17: "Arsenal-Ferro; Patronato-Chaco For Ever; San Martín SJ-Quilmes; Excursionistas-Central Norte; All Boys-Almagro; Aldosivi-Deportivo Morón; Gimnasia (Jujuy)-Racing (CBA); Temperley-Mitre SDE; Agropecuario-Almirante Brown",
    18: "Ferro-Agropecuario; Chaco For Ever-Arsenal; Quilmes-Patronato; Central Norte-San Martín SJ; Almagro-Excursionistas; Deportivo Morón-All Boys; Racing (CBA)-Aldosivi; Mitre SDE-Gimnasia (Jujuy); Almirante Brown-Temperley",
};

const ZONA_B = {
    1: "Ciudad Bolívar-Los Andes; Tristán Suárez-San Martín (Tucumán); Cipolletti-Atlético Rafaela; Estudiantes RC-Defensores; Estudiantes-Colegiales; Chacarita-Deportivo Maipú; Gimnasia y Tiro-Colón; San Telmo-Midland; San Martín (Formosa)-Atlanta",
    2: "San Martín (Formosa)-Ciudad Bolívar; Atlanta-San Telmo; Midland-Gimnasia y Tiro; Colón-Chacarita; Deportivo Maipú-Estudiantes; Colegiales-Estudiantes RC; Defensores-Cipolletti; Atlético Rafaela-Tristán Suárez; San Martín (Tucumán)-Los Andes",
    3: "Ciudad Bolívar-San Martín (Tucumán); Los Andes-Atlético Rafaela; Tristán Suárez-Defensores; Cipolletti-Colegiales; Estudiantes RC-Deportivo Maipú; Estudiantes-Colón; Chacarita-Midland; Gimnasia y Tiro-Atlanta; San Telmo-San Martín (Formosa)",
    4: "San Telmo-Ciudad Bolívar; San Martín (Formosa)-Gimnasia y Tiro; Atlanta-Chacarita; Midland-Estudiantes; Colón-Estudiantes RC; Deportivo Maipú-Cipolletti; Colegiales-Tristán Suárez; Defensores-Los Andes; Atlético Rafaela-San Martín (Tucumán)",
    5: "Ciudad Bolívar-Atlético Rafaela; San Martín (Tucumán)-Defensores; Los Andes-Colegiales; Tristán Suárez-Deportivo Maipú; Cipolletti-Colón; Estudiantes RC-Midland; Estudiantes-Atlanta; Chacarita-San Martín (Formosa); Gimnasia y Tiro-San Telmo",
    6: "Gimnasia y Tiro-Ciudad Bolívar; San Telmo-Chacarita; San Martín (Formosa)-Estudiantes; Atlanta-Estudiantes RC; Midland-Cipolletti; Colón-Tristán Suárez; Deportivo Maipú-Los Andes; Colegiales-San Martín (Tucumán); Defensores-Atlético Rafaela",
    8: "Ciudad Bolívar-Defensores; Atlético Rafaela-Colegiales; San Martín (Tucumán)-Deportivo Maipú; Los Andes-Colón; Tristán Suárez-Midland; Cipolletti-Atlanta; Estudiantes RC-San Martín (Formosa); Estudiantes-San Telmo; Chacarita-Gimnasia y Tiro",
    9: "Chacarita-Ciudad Bolívar; Gimnasia y Tiro-Estudiantes; San Telmo-Estudiantes RC; San Martín (Formosa)-Cipolletti; Atlanta-Tristán Suárez; Midland-Los Andes; Colón-San Martín (Tucumán); Deportivo Maipú-Atlético Rafaela; Colegiales-Defensores",
    10: "Ciudad Bolívar-Colegiales; Defensores-Deportivo Maipú; Atlético Rafaela-Colón; San Martín (Tucumán)-Midland; Los Andes-Atlanta; Tristán Suárez-San Martín (Formosa); Cipolletti-San Telmo; Estudiantes RC-Gimnasia y Tiro; Estudiantes-Chacarita",
    11: "Estudiantes-Ciudad Bolívar; Chacarita-Estudiantes RC; Gimnasia y Tiro-Cipolletti; San Telmo-Tristán Suárez; San Martín (Formosa)-Los Andes; Atlanta-San Martín (Tucumán); Midland-Atlético Rafaela; Colón-Defensores; Deportivo Maipú-Colegiales",
    12: "Ciudad Bolívar-Deportivo Maipú; Colegiales-Colón; Defensores-Midland; Atlético Rafaela-Atlanta; San Martín (Tucumán)-San Martín (Formosa); Los Andes-San Telmo; Tristán Suárez-Gimnasia y Tiro; Cipolletti-Chacarita; Estudiantes RC-Estudiantes",
    13: "Estudiantes RC-Ciudad Bolívar; Estudiantes-Cipolletti; Chacarita-Tristán Suárez; Gimnasia y Tiro-Los Andes; San Telmo-San Martín (Tucumán); San Martín (Formosa)-Atlético Rafaela; Atlanta-Defensores; Midland-Colegiales; Colón-Deportivo Maipú",
    14: "Ciudad Bolívar-Colón; Deportivo Maipú-Midland; Colegiales-Atlanta; Defensores-San Martín (Formosa); Atlético Rafaela-San Telmo; San Martín (Tucumán)-Gimnasia y Tiro; Los Andes-Chacarita; Tristán Suárez-Estudiantes; Cipolletti-Estudiantes RC",
    15: "Cipolletti-Ciudad Bolívar; Estudiantes RC-Tristán Suárez; Estudiantes-Los Andes; Chacarita-San Martín (Tucumán); Gimnasia y Tiro-Atlético Rafaela; San Telmo-Defensores; San Martín (Formosa)-Colegiales; Atlanta-Deportivo Maipú; Midland-Colón",
    16: "Ciudad Bolívar-Midland; Colón-Atlanta; Deportivo Maipú-San Martín (Formosa); Colegiales-San Telmo; Defensores-Gimnasia y Tiro; Atlético Rafaela-Chacarita; San Martín (Tucumán)-Estudiantes; Los Andes-Estudiantes RC; Tristán Suárez-Cipolletti",
    17: "Tristán Suárez-Ciudad Bolívar; Cipolletti-Los Andes; Estudiantes RC-San Martín (Tucumán); Estudiantes-Atlético Rafaela; Chacarita-Defensores; Gimnasia y Tiro-Colegiales; San Telmo-Deportivo Maipú; San Martín (Formosa)-Colón; Atlanta-Midland",
    18: "Ciudad Bolívar-Atlanta; Los Andes-Tristán Suárez; San Martín (Tucumán)-Cipolletti; Atlético Rafaela-Estudiantes RC; Defensores-Estudiantes; Colegiales-Chacarita; Deportivo Maipú-Gimnasia y Tiro; Colón-San Telmo; Midland-San Martín (Formosa)",
};

const INTERZONAL = "Agropecuario-Ciudad Bolívar; Almagro-Estudiantes; Ferro-Atlanta; Central Norte-Gimnasia y Tiro; Chaco For Ever-San Martín (Formosa); Excursionistas-Defensores; San Martín SJ-Deportivo Maipú; Deportivo Morón-Midland; Gimnasia (Jujuy)-Cipolletti; Temperley-Los Andes; Mitre SDE-San Martín (Tucumán); Quilmes-San Telmo; Racing (CBA)-Estudiantes RC; Arsenal-Tristán Suárez; Patronato-Colón; Aldosivi-Atlético Rafaela";
const PROVISORIOS = "All Boys-Chacarita; Almirante Brown-Colegiales";
// Inicio 13/02 y tercera fecha 27/02 (rionegro.com.ar, mundoascenso.com.ar). El resto, a confirmar.
const DATES = { 1: '2027-02-13', 2: '2027-02-20', 3: '2027-02-27' };

const parse = line => line.split(';').map(p => p.trim().split('-').map(s => {
    if (!IDS[s]) throw new Error('Equipo desconocido: ' + s);
    return IDS[s];
}));

const matches = [];
for (let r = 1; r <= 36; r++) {
    const leg = r <= 18 ? r : r - 18;
    const games = leg === 7
        ? [...parse(INTERZONAL).map(p => [p, { type: 'interzonal' }]), ...parse(PROVISORIOS).map(p => [p, { type: 'interzonal', isProvisional: true }])]
        : [...parse(ZONA_A[leg]), ...parse(ZONA_B[leg])].map(p => [p, {}]);
    games.forEach(([[h, a], extra], i) => matches.push({
        id: `3${String(r).padStart(2, '0')}${String(i + 1).padStart(2, '0')}`,
        ...(DATES[r] ? { date: DATES[r] } : {}),
        round: r, tournament: 'apertura',
        homeTeamId: r <= 18 ? h : a, awayTeamId: r <= 18 ? a : h,
        homeScore: null, awayScore: null, isPlayed: false, ...extra,
    }));
}

// ── Validación ──
const errors = [];
const zone = {};
for (const [z, rounds] of [['A', ZONA_A], ['B', ZONA_B]]) parse(rounds[1]).flat().forEach(id => { zone[id] = z; });
const ids = Object.values(IDS);
const pairs = {};
for (let r = 1; r <= 36; r++) {
    const seen = matches.filter(m => m.round === r).flatMap(m => [m.homeTeamId, m.awayTeamId]);
    if (seen.length !== 36 || new Set(seen).size !== 36) errors.push('fecha ' + r + ' incompleta');
}
for (const m of matches) {
    if ((zone[m.homeTeamId] !== zone[m.awayTeamId]) !== (m.type === 'interzonal')) errors.push('zona: ' + m.homeTeamId + '-' + m.awayTeamId);
    const k = m.homeTeamId + '|' + m.awayTeamId;
    pairs[k] = (pairs[k] ?? 0) + 1;
}
if (Object.values(pairs).some(n => n !== 1) || Object.keys(pairs).length !== 648) errors.push('cruces repetidos');
for (const id of ids) if (matches.filter(m => m.homeTeamId === id).length !== 18) errors.push(id + ': localías');
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

writeFileSync(new URL('../src/lib/data/nacional-b/official_fixture.json', import.meta.url), JSON.stringify(matches, null, 1) + '\n');
console.log('OK: ' + matches.length + ' partidos.');
