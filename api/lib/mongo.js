import { MongoClient } from "mongodb";

const databaseName = process.env.MONGO_DB_NAME || "shubham";

const clientOptions = {
  maxPoolSize: 5,
  serverSelectionTimeoutMS: 5000,
};

let clientPromise = globalThis.__portfolioMongoClient;
if (!clientPromise) {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not configured.");
  }
  const client = new MongoClient(uri, clientOptions);
  clientPromise = client.connect();
  globalThis.__portfolioMongoClient = clientPromise;
}

export async function messagesCollection() {
  const client = await clientPromise;
  return client.db(databaseName).collection("messages");
}
