# CarDash Web

Server side of [CarDash](https://github.com/moudjane/CarDash-iOS), an iPhone dashboard for a hybrid car that reads live data from an OBD2 Bluetooth dongle and records every drive.

The iOS app uploads each finished trip here. The API stores the trips with their second-by-second points (speed, battery power, charge, rpm, fuel rate, GPS), and a private website will show the history.

```
car ──OBD2──→ iPhone ──HTTPS──→ Caddy ──→ Spring Boot API ──→ PostgreSQL
                                └──────────── VPS ────────────┘
```

## Structure

```
backend/             REST API: Spring Boot 4, Java 25, PostgreSQL (+ Dockerfile)
frontend/            website: Angular (to come)
deploy/Caddyfile     reverse proxy config on the VPS (HTTPS)
docs/api.md          API contract
docs/*.postman_*     Postman collection
docker-compose.yml   PostgreSQL + API
.env.example         secrets to set in .env
```

## Run locally

Requirements: Docker.

1. Create the `.env` file (git-ignored) and fill in both values:
   ```bash
   cp .env.example .env
   openssl rand -hex 32   # once per value
   ```
2. Start the database and the API:
   ```bash
   docker compose up -d --build
   ```
3. Check:
   ```bash
   curl http://localhost:8080/api/health
   ```

Both containers are published on `127.0.0.1` only.

### From IntelliJ

To run the API from the IDE instead, stop its container (`docker compose stop backend`), copy `backend/src/main/resources/application.properties.example` to `application.properties`, and set `POSTGRES_PASSWORD` and `CARDASH_API_KEY` in the run configuration.

## Deployment

On an Ubuntu VPS with Docker and Caddy, behind a DNS record for the domain:

```bash
git clone https://github.com/moudjane/CarDash-Web.git && cd CarDash-Web
cp .env.example .env && chmod 600 .env   # fill in new secrets
docker compose up -d --build
cp deploy/Caddyfile /etc/caddy/Caddyfile && systemctl reload caddy
```

Caddy gets and renews the Let's Encrypt certificate. Update with `git pull && docker compose up -d --build`.

## API

| Method | Path              |                                    |
| ------ | ----------------- | ---------------------------------- |
| GET    | `/api/health`     | public                             |
| PUT    | `/api/trips/{id}` | create or replace a trip           |
| GET    | `/api/trips`      | list, newest first, without points |
| GET    | `/api/trips/{id}` | one trip with its points           |
| DELETE | `/api/trips/{id}` | delete a trip                      |

Every `/trips` call needs `Authorization: Bearer <CARDASH_API_KEY>`. Full contract: [docs/api.md](docs/api.md).

## Tests

`CardashApiApplicationTests` starts the whole application: it needs the database running and both variables.

```bash
cd backend
POSTGRES_PASSWORD=your-password CARDASH_API_KEY=test ./mvnw test
```

## Roadmap

- [x] REST API for trips, API key
- [x] Upload from the iOS app
- [x] Deployment on a VPS with HTTPS
- [ ] Database backups
- [ ] Controller tests
- [ ] Angular website
- [ ] Database migrations with Flyway
