import * as express from "express";

import * as SocketIO from "socket.io";
import * as http from "http";

import * as cluster from "cluster";

import * as DB from "./dbconnection";
import { getDbConnectionString } from "./getDbConnectionString";
import { GetPlayerViewManager } from "./playerviewmanager";
import ConfigureRoutes from "./routes";
import GetSessionMiddleware from "./session";
import ConfigureSockets from "./sockets";

async function improvedInitiativeServer() {
  const app = express();
  app.set("trust proxy", true);
  const server = new http.Server(app);

  const dbConnectionString = await getDbConnectionString();
  await DB.initialize(dbConnectionString);

  const playerViews = await GetPlayerViewManager();

  const session = await GetSessionMiddleware(process.env.REDIS_URL);
  app.use(session);

  await ConfigureRoutes(app, playerViews);

  const defaultPort = parseInt(process.env.PORT || "80");

  // Initiative Améliorée : HOST=127.0.0.1 (cette machine seulement) ou 0.0.0.0 (réseau local)
  const host = process.env.HOST;
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    if (host) {
      server.listen(defaultPort, host, () => resolve());
    } else {
      server.listen(defaultPort, () => resolve());
    }
  });
  console.log("Launched Improved Initiative server.");

  const io = new SocketIO.Server(server);
  ConfigureSockets(io, session, playerViews);

  if (cluster.worker) {
    console.log("Improved Initiative node %s running", cluster.worker.id);
  }
}

improvedInitiativeServer().catch(error => {
  if (error && error.code === "EADDRINUSE") {
    console.error(
      "ERREUR : le port " + (process.env.PORT || "80") + " est déjà utilisé par un autre programme."
    );
  } else {
    console.error("ERREUR au démarrage du serveur :", error);
  }
  process.exit(1);
});
