import { MongoClient } from "mongodb";

const clientOptions = {
  maxPoolSize: 5,
  serverSelectionTimeoutMS: 5000,
};

let clientPromise = globalThis.__portfolioMongoClient;

async function getClient() {
  if (!clientPromise) {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error("MONGO_URI is not configured.");
    }
    const client = new MongoClient(uri, clientOptions);
    clientPromise = client.connect().catch((error) => {
      clientPromise = undefined;
      globalThis.__portfolioMongoClient = undefined;
      throw error;
    });
    globalThis.__portfolioMongoClient = clientPromise;
  }

  return clientPromise;
}

function getDatabaseName() {
  if (process.env.MONGO_DB_NAME && process.env.MONGO_DB_NAME.trim()) {
    return process.env.MONGO_DB_NAME.trim();
  }
  const match = String(process.env.MONGO_URI || "").match(/mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i);
  return match?.[1] ? decodeURIComponent(match[1]) : "shubham";
}

export async function messagesCollection() {
  const client = await getClient();
  return client.db(getDatabaseName()).collection("messages");
}

export async function projectsCollection() {
  const client = await getClient();
  return client.db(getDatabaseName()).collection("projects");
}

export async function siteCollection() {
  const client = await getClient();
  return client.db(getDatabaseName()).collection("site");
}


