// Server configuration for index.js.
// The port is read from here — change it and restart the server.
// Env vars (PORT, HOST) override the values below when set.

module.exports = {
  // Port the HTTP server listens on.
  port: 3000,

  // Bind address. 0.0.0.0 exposes the site on every network interface.
  host: "0.0.0.0",

  // Leave null to decide automatically:
  //   NODE_ENV=development or a missing .next build -> dev mode
  //   otherwise -> serve the production build
  // Set true/false to force a mode.
  dev: null,
};
