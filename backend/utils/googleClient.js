import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { google } from "googleapis";
import ConnectedAccount from "../models/connectedAccount.js";
import { decrypt, encrypt } from "./encryption.js";

dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env"),
});

function getDatabaseName(uri) {
  const configuredName = process.env.MONGO_DB_NAME?.trim();
  if (configuredName) return configuredName;

  const match = String(uri).match(/mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i);
  return match?.[1] ? decodeURIComponent(match[1]) : "shubham";
}

let googleConnectionPromise;

export async function ensureDatabaseConnection() {
  if (!googleConnectionPromise) {
    const uri = process.env.MONGO_URI_AI;
    if (!uri) {
      throw new Error("MONGO_URI_AI is not configured.");
    }

    const connection = mongoose.createConnection(uri, {
      dbName: getDatabaseName(uri),
    });
    googleConnectionPromise = connection
      .asPromise()
      .then(() =>
        connection.models.ConnectedAccount ||
        connection.model("ConnectedAccount", ConnectedAccount.schema)
      )
      .catch((error) => {
        googleConnectionPromise = undefined;
        throw error;
      });
  }

  return googleConnectionPromise;
}

export function createGoogleOAuthClient() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } =
    process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
    throw new Error("Google OAuth client environment variables are not configured.");
  }
  return new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI
  );
}

export async function saveGoogleTokens(userId, tokens) {
  if (!userId || !tokens.access_token) {
    throw new Error("A user ID and Google access token are required.");
  }
  const ConnectedAccountModel = await ensureDatabaseConnection();

  const update = { accessToken: encrypt(tokens.access_token) };
  if (tokens.refresh_token) update.refreshToken = encrypt(tokens.refresh_token);
  if (Number.isFinite(tokens.expiry_date)) update.expiryDate = tokens.expiry_date;
  if (tokens.scope) update.scopes = tokens.scope.split(" ");

  await ConnectedAccountModel.findOneAndUpdate(
    { userId, provider: "google" },
    { $set: update, $setOnInsert: { userId, provider: "google" } },
    { upsert: true, setDefaultsOnInsert: true }
  );
}

export async function getGoogleClients(userId) {
  const ConnectedAccountModel = await ensureDatabaseConnection();
  const account = await ConnectedAccountModel.findOne({ userId, provider: "google" });
  if (!account) {
    throw new Error("Please connect your Google account first.");
  }

  const oauth2Client = createGoogleOAuthClient();
  oauth2Client.setCredentials({
    access_token: decrypt(account.accessToken),
    refresh_token: account.refreshToken
      ? decrypt(account.refreshToken)
      : undefined,
    expiry_date: account.expiryDate,
  });

  oauth2Client.on("tokens", (tokens) => {
    const update = {};
    if (tokens.access_token) update.accessToken = encrypt(tokens.access_token);
    if (tokens.refresh_token) update.refreshToken = encrypt(tokens.refresh_token);
    if (tokens.expiry_date) update.expiryDate = tokens.expiry_date;

    if (Object.keys(update).length) {
      void ConnectedAccountModel.updateOne(
        { _id: account._id },
        { $set: update }
      ).catch((error) => {
        console.error("[Google OAuth] Failed to persist refreshed tokens:", error);
      });
    }
  });

  return {
    oauth2Client,
    gmail: google.gmail({ version: "v1", auth: oauth2Client }),
    calendar: google.calendar({ version: "v3", auth: oauth2Client }),
  };
}
