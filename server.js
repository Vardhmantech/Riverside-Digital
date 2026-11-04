/*
 * Hostinger / Passenger startup file.
 * Passenger boots this file and expects it to listen on the port it
 * provides via the PORT environment variable.
 *
 * Requires a production build first:  npm ci && npm run build
 * Then start with:                    node server.js
 */
const { createServer } = require("http");
const next = require("next");

const port = Number(process.env.PORT) || 3000;
const app = next({ dev: process.env.NODE_ENV !== "production" });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => handle(req, res)).listen(port, () => {
    console.log(`Riverside Digital ready on http://localhost:${port}`);
  });
});
