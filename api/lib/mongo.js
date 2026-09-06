import { MongoClient } from "mongodb";

const clientOptions = {
  maxPoolSize: 5,
  serverSelectionTimeoutMS: 5000,
};

let clientPromise = globalThis.__portfolioMongoClient;

export async function messagesCollection() {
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

  const client = await clientPromise;
  return client.db(process.env.MONGO_DB_NAME || "shubham").collection("messages");
}
