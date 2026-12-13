import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const databaseUrl = process.env.DATABASE_URL;
const databaseName = process.env.DATABASE_NAME;
const authSecret = process.env.BETTER_AUTH_SECRET;
const authUrl = process.env.BETTER_AUTH_URL;

if (!databaseUrl || !databaseName || !authSecret || !authUrl) {
  throw new Error("Better Auth environment variables are missing");
}

const client = new MongoClient(databaseUrl);
export const authDb = client.db(databaseName);

export const auth = betterAuth({
  appName: "PizzaHub",
  baseURL: authUrl,
  secret: authSecret,

  database: mongodbAdapter(authDb, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionStatus: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      update: {
        before: async (updatedUser) => {
          if (typeof updatedUser.image === "string") {
            throw APIError.from("BAD_REQUEST", {
              code: "PROFILE_IMAGE_UPLOAD_REQUIRED",
              message: "Profile images must be uploaded as image files.",
            });
          }
        },
      },
    },
  },

  plugins: [jwt()],
});
