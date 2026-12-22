import { readFileSync } from 'node:fs';
import { once } from 'node:events';
import jsonServer from 'json-server';
import { startServer } from '../src/server.js';

const readDb = () =>
  JSON.parse(readFileSync(new URL('../db.json', import.meta.url), 'utf8'));

export const setup = async (t) => {
  const db = readDb();
  const requests = [];

  const rest = jsonServer.create();
  rest.use((req, _res, next) => {
    requests.push(decodeURIComponent(req.originalUrl));
    next();
  });
  rest.use(jsonServer.router(readDb()));
  const restServer = rest.listen(0, '127.0.0.1');
  await once(restServer, 'listening');
  process.env.API_URL = `http://127.0.0.1:${restServer.address().port}`;

  const { server, url } = await startServer({ port: 0 });

  t.after(async () => {
    await server.stop();
    restServer.closeAllConnections();
    restServer.close();
  });

  const query = async (source, variables) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: source, variables }),
    });
    return response.json();
  };

  return { db, query, requests, restUrl: process.env.API_URL };
};
