import { MongoClient } from "mongodb";

const databaseName = process.env.MONGO_DB_NAME || "shubham";

let client;
let clientPromise;

export async function messagesCollection() {
  if (!clientPromise) {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error("MONGO_URI is not configured.");
    }
    client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    clientPromise = client.connect();
  }
  const connectedClient = await clientPromise;
  return connectedClient.db(databaseName).collection("messages");
}

export async function projectsCollection() {
  if (!clientPromise) await messagesCollection();
  const connectedClient = await clientPromise;
  return connectedClient.db(databaseName).collection("projects");
}

export async function siteCollection() {
  if (!clientPromise) await messagesCollection();
  const connectedClient = await clientPromise;
  return connectedClient.db(databaseName).collection("site");
}

export async function galleryCollection() {
  if (!clientPromise) await messagesCollection();
  const connectedClient = await clientPromise;
  return connectedClient.db(databaseName).collection("gallery");
}


