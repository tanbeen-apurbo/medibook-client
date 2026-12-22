import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

// Better Auth owns the authentication collections in the SAME
// "MediBook" database that the Express API uses:
//   user, session, account, verification, jwks
// Express only READS these documents and adds app fields (role/status).

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db("MediBook");

const appUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";

// Google is optional. If the keys are missing, the provider is not registered
// and the rest of Better Auth (email + password) still works normally.
const googleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
);

export const auth = betterAuth({
  baseURL: appUrl,
  secret: process.env.BETTER_AUTH_SECRET,

  // Only requests coming from our own frontend are trusted.
  trustedOrigins: [appUrl, "http://localhost:3000"].filter(
    (origin, index, list) => origin && list.indexOf(origin) === index,
  ),

  database: mongodbAdapter(db, { client }),

  // Email + password login. Minimum 8 characters keeps passwords safer.
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  // Google OAuth login.
  socialProviders: googleConfigured
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
      }
    : {},

  session: {
    // Session is cached for 7 days. The cookie itself stays httpOnly.
    expiresIn: 60 * 60 * 24 * 7,
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },

  // The JWT plugin adds:
  //   GET /api/auth/jwks   -> public keys used by Express to verify tokens
  //   GET /api/auth/token  -> returns a short-lived signed JWT for the user
  plugins: [jwt()],
});
