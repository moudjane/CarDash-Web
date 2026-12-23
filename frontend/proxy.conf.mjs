import path from 'node:path';

// Read CARDASH_API_KEY from the repo's .env, the same file docker compose uses.
// A variable already exported in the shell wins over the file.
process.loadEnvFile(path.join(import.meta.dirname, '..', '.env'));

if (!process.env.CARDASH_API_KEY) {
  throw new Error('CARDASH_API_KEY is missing from CarDash-Web/.env');
}

export default {
  '/api': {
    headers: {
      Authorization: `Bearer ${process.env.CARDASH_API_KEY}`,
    },
    target: 'http://localhost:8080',
    secure: false,
  },
};
