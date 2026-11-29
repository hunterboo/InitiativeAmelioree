import { MongoMemoryServer } from "mongodb-memory-server";

let mongod;

export async function getDbConnectionString() {
  if (process.env.DB_CONNECTION_STRING) {
    return process.env.DB_CONNECTION_STRING;
  }

  // Initiative Améliorée : en usage local, pas de base de données (les données restent
  // dans le navigateur). IN_MEMORY_DB=1 rétablit le comportement d'origine.
  if (!process.env.IN_MEMORY_DB) {
    console.log("No connection string found, running without database.");
    return "";
  }

  console.log("No connection string found, initializing in-memory DB");
  mongod = await MongoMemoryServer.create();
  return await mongod.getUri();
}
