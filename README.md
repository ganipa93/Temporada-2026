# Temporada 2027

Fixture, tablas y simulador del fútbol argentino: Liga Profesional, Primera Nacional y B Metropolitana.
Publicado en https://temporada-2026.vercel.app (cada push a `master` se publica solo).

| Categoría | Dirección |
| --- | --- |
| Liga Profesional | `/apertura`, `/clausura`, `/copa-argentina`, `/annual`, `/promedios`, `/equipos` |
| Primera Nacional | `/nacional`, `/nacional/equipos` |
| B Metropolitana | `/b-metro`, `/b-metro/equipos` |

## Uso

```bash
npm install
npm run dev
```

## Datos

- **Fixture:** `src/lib/data/<categoría>/official_fixture.json`. Se genera y valida con `node scripts/buildFixture{Primera,Nacional,BMetro}2027.mjs`.
- **Equipos:** `src/lib/data/<categoría>/teams.ts` (planteles, técnicos y puntos previos).
- **Resultados reales:** `/api/results/<categoría>` lee ESPN y `src/lib/results.ts` los aplica sobre el fixture. Siempre pisan lo simulado.
- **Reglas de la temporada:** `src/lib/season.ts`. Reducido y promociones: `src/lib/reducido.ts`.
- **Modelo del simulador:** `src/lib/strength.ts`.

Lo que simula cada persona se guarda en su navegador.
