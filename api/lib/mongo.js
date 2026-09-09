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

export async function messagesCollection() {
  const client = await getClient();
  return client.db(process.env.MONGO_DB_NAME || "shubham").collection("messages");
}

export async function projectsCollection() {
  const client = await getClient();
  return client.db(process.env.MONGO_DB_NAME || "shubham").collection("projects");
}

export async function siteCollection() {
  const client = await getClient();
  return client.db(process.env.MONGO_DB_NAME || "shubham").collection("site");
}

export async function galleryCollection() {
  const client = await getClient();
  return client.db(process.env.MONGO_DB_NAME || "shubham").collection("gallery");
}


