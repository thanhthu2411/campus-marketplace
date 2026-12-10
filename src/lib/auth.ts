import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import mongodb from "./server/db.ts";

const client = mongodb.getClient();
const db = mongodb.getDb();

// Better Auth validates the browser's Origin header for state-changing
// requests. The deployed Render URL must be configured as an environment
// variable so it is trusted in production while localhost remains available
// during development.
const configuredBaseURL = process.env.BETTER_AUTH_URL?.replace(/\/$/, "");
const trustedOrigins = [
  configuredBaseURL,
  "http://localhost:5173",
  "http://localhost:4173",
].filter((origin): origin is string => Boolean(origin));

export const auth = betterAuth({
  ...(configuredBaseURL ? { baseURL: configuredBaseURL } : {}),
  trustedOrigins,
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      firstName: { type: "string", required: true },
      lastName: { type: "string", required: true },
    },
  },
});
