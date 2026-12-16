import { getGoogleClients } from "./googleClient.js";

export async function listEvents({ timeMin, timeMax } = {}, userId) {
  if (typeof timeMin !== "string" || typeof timeMax !== "string") {
    throw new TypeError("timeMin and timeMax are required.");
  }

  const { calendar } = await getGoogleClients(userId);
  const result = await calendar.events.list({
    calendarId: "primary",
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: "startTime",
  });

  return (result.data.items || []).map((event) => ({
    id: event.id,
    title: event.summary,
    start: event.start?.dateTime || event.start?.date,
    end: event.end?.dateTime || event.end?.date,
  }));
}

export async function createEvent(
  { title, start, end, description } = {},
  userId
) {
  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof start !== "string" ||
    typeof end !== "string" ||
    (description !== undefined && typeof description !== "string")
  ) {
    throw new TypeError("title, start, and end are required.");
  }

  const { calendar } = await getGoogleClients(userId);
  const result = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: title.trim(),
      description,
      start: { dateTime: start, timeZone: "Asia/Kolkata" },
      end: { dateTime: end, timeZone: "Asia/Kolkata" },
    },
  });

  return { id: result.data.id };
}

export async function listEmails({ query = "", maxResults = 5 } = {}, userId) {
  if (
    typeof query !== "string" ||
    !Number.isInteger(maxResults) ||
    maxResults < 1 ||
    maxResults > 10
  ) {
    throw new TypeError("query must be text and maxResults must be between 1 and 10.");
  }

  const { gmail } = await getGoogleClients(userId);
  const result = await gmail.users.messages.list({
    userId: "me",
    q: query,
    maxResults,
  });
  const messages = result.data.messages || [];

  return Promise.all(
    messages
      .filter((message) => typeof message.id === "string")
      .map(async (message) => {
        const details = await gmail.users.messages.get({
          userId: "me",
          id: message.id,
          format: "metadata",
          metadataHeaders: ["From", "Subject", "Date"],
        });
        const headers = details.data.payload?.headers || [];
        const getHeader = (name) =>
          headers.find((header) => header.name === name)?.value || "";

        return {
          id: message.id,
          from: getHeader("From"),
          subject: getHeader("Subject"),
          date: getHeader("Date"),
          snippet: details.data.snippet,
        };
      })
  );
}

export async function sendEmail({ to, subject, body } = {}, userId) {
  if (
    typeof to !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) ||
    typeof subject !== "string" ||
    !subject.trim() ||
    typeof body !== "string"
  ) {
    throw new TypeError("A valid to address, subject, and body are required.");
  }

  const safeHeader = (value) => value.replace(/[\r\n]+/g, " ");
  const message = [
    `To: ${safeHeader(to)}`,
    `Subject: =?UTF-8?B?${Buffer.from(safeHeader(subject)).toString("base64")}?=`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    body,
  ].join("\r\n");
  const { gmail } = await getGoogleClients(userId);
  const result = await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw: Buffer.from(message).toString("base64url") },
  });

  return { id: result.data.id, threadId: result.data.threadId };
}
