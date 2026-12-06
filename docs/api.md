# CarDash API

Base URL: `https://<domain>/api` (local: `http://localhost:8080/api`)

All `/trips` endpoints require `Authorization: Bearer <API_KEY>`. Otherwise: `401`.

## Endpoints

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/health` | — | `200` `{"status":"UP"}` | — |
| PUT | `/trips/{id}` | Trip (with points) | `201` created, `200` replaced | `400` invalid, `401` |
| GET | `/trips` | — | `200` list of summaries, newest first | `401` |
| GET | `/trips/{id}` | — | `200` trip with points | `401`, `404` |
| DELETE | `/trips/{id}` | — | `204` | `401`, `404` |

`{id}` is the UUID created by the app. Sending the same trip twice replaces it (no duplicates).

## Trip

Dates are ISO 8601 in UTC (`2026-12-03T08:12:00Z`). Fields marked *optional* may be `null`.

| Field | Type | Unit / meaning |
|---|---|---|
| `id` | UUID | set by the app |
| `startedAt`, `endedAt` | date | |
| `distanceKm` | number | km |
| `movingSeconds` | number | s, speed ≥ 3 km/h |
| `evSeconds`, `evKm` | number | s / km moving with the engine off |
| `engineSeconds` | number | s, petrol engine running |
| `maxSpeed` | number | km/h |
| `fuelUsedLitres` | number | L |
| `fuelSource` | string | `MAF`, `TANK` or `NONE` |
| `fuelStartPct`, `fuelEndPct` | number, optional | % of the tank |
| `socStart`, `socEnd`, `socMin`, `socMax` | number, optional | hybrid battery charge, % |
| `kwhOut`, `kwhRegen` | number | kWh drawn / recovered |
| `maxKw`, `maxRegenKw` | number | kW |
| `coolantMax`, `hvTempMax`, `ambient` | number, optional | °C |
| `points` | array of Point | about 1 per second, max ~3600 |

## Point

| Field | Type | Unit / meaning |
|---|---|---|
| `t` | number | s since the start |
| `speed`, `kw`, `soc`, `rpm`, `fuelRate` | number, optional | km/h, kW (+ drawn, − regen), %, rpm, L/h |
| `lat`, `lon` | number, optional | phone GPS, null without a fix |

## Summary (`GET /trips`)

Same as Trip, without `points`.
