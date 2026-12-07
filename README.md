# CarDash Web

Server side of [CarDash](https://github.com/moudjane/CarDash-iOS), an iPhone dashboard for a hybrid car that reads live data from an OBD2 Bluetooth dongle and records every drive.

The iOS app uploads each finished trip here. The API stores the trips with their second-by-second points (speed, battery power, charge, rpm, fuel rate, GPS), and a private website will show the history.

## Structure

```
backend/             REST API: Spring Boot 4, Java 25, PostgreSQL
frontend/            website: Angular (to come)
docs/api.md          API contract
docs/*.postman_*     Postman collection
docker-compose.yml   PostgreSQL for local development
```

## Run locally

Requirements: Java 25, Docker.

1. Create a `.env` file at the root (it is git-ignored):
   ```
   POSTGRES_PASSWORD=choose-a-password
   ```
2. Start the database:
   ```bash
   docker compose up -d
   ```
3. Configure the API:
   ```bash
   cp backend/src/main/resources/application.properties.example backend/src/main/resources/application.properties
   ```
4. Start the API with two environment variables:
   ```bash
   cd backend
   POSTGRES_PASSWORD=choose-a-password CARDASH_API_KEY=$(openssl rand -hex 32) ./mvnw spring-boot:run
   ```
   Keep the generated key: clients need it.
5. Check:
   ```bash
   curl http://localhost:8080/api/health
   ```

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
POSTGRES_PASSWORD=choose-a-password CARDASH_API_KEY=test ./mvnw test
```

## Roadmap

- [x] REST API for trips, API key
- [x] Upload from the iOS app
- [ ] Controller tests
- [ ] Angular website
- [ ] Deployment on a VPS with HTTPS
- [ ] Database migrations with Flyway
