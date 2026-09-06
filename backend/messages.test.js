import test from "node:test";
import assert from "node:assert/strict";
import { requireAdminAuth } from "./routes/contact.js";

test("requireAdminAuth blocks requests without a configured admin key", () => {
  delete process.env.ADMIN_API_KEY;

  let calledNext = false;
  const req = {
    headers: {},
  };
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };

  requireAdminAuth(req, res, () => {
    calledNext = true;
  });

  assert.equal(res.statusCode, 500);
  assert.equal(calledNext, false);
});

test("requireAdminAuth allows requests with the configured admin key", () => {
  let calledNext = false;
  process.env.ADMIN_API_KEY = "secret-key";

  const req = {
    headers: {
      "x-admin-key": "secret-key",
    },
  };
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };

  requireAdminAuth(req, res, () => {
    calledNext = true;
  });

  assert.equal(calledNext, true);
  assert.equal(res.statusCode, 200);
  delete process.env.ADMIN_API_KEY;
});
