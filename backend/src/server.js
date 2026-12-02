import { createApp } from './app.js';
import { createDatabase } from './config/database.js';
import { env } from './config/env.js';
import { seedDatabase } from './config/seed.js';

createDatabase(env.dbPath);
seedDatabase();

const app = createApp();

app.listen(env.port, env.host, () => {
  console.log(`AGUA BATATILLA API escuchando en http://${env.host}:${env.port}/api/v1`);
});
