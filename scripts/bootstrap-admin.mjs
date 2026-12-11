import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";

const databaseUrl = process.env.DATABASE_URL;
const databaseName = process.env.DATABASE_NAME;
const authSecret = process.env.BETTER_AUTH_SECRET;
const authUrl = process.env.BETTER_AUTH_URL;
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
const adminName = process.env.ADMIN_NAME?.trim() || "PizzaHub Admin";

if (!databaseUrl || !databaseName || !authSecret || !authUrl) {
  console.error("Missing Better Auth / MongoDB environment variables.");
  process.exit(1);
}

if (!adminEmail || !adminPassword) {
  console.error(
    "Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables.",
  );
  process.exit(1);
}

if (adminPassword.length < 8) {
  console.error("ADMIN_PASSWORD must be at least 8 characters long.");
  process.exit(1);
}

const client = new MongoClient(databaseUrl);

async function run() {
  await client.connect();
  const db = client.db(databaseName);
  const users = db.collection("users");

  const existing = await users.findOne({ email: adminEmail });
  if (existing) {
    if (existing.role === "admin") {
      console.log(`Admin account already exists (${adminEmail}). No changes made.`);
      return;
    }

    throw new Error(
      `Cannot bootstrap admin: an account with email ${adminEmail} already exists with non-admin role "${String(existing.role ?? "unknown")}".`,
    );
  }

  const auth = betterAuth({
    appName: "PizzaHub",
    baseURL: authUrl,
    secret: authSecret,
    database: mongodbAdapter(db, { client }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    user: {
      modelName: "users",
      additionalFields: {
        role: { type: "string", required: false, defaultValue: "customer", input: false },
        isBlocked: { type: "boolean", required: false, defaultValue: false, input: false },
      },
    },
    plugins: [jwt()],
  });

  const result = await auth.api.signUpEmail({
    body: {
      name: adminName,
      email: adminEmail,
      password: adminPassword,
    },
  });

  if (!result?.user?.id) {
    throw new Error("Failed to create admin user via Better Auth.");
  }

  const filter = ObjectId.isValid(result.user.id)
    ? { $or: [{ _id: new ObjectId(result.user.id) }, { id: result.user.id }] }
    : { id: result.user.id };

  const updateResult = await users.updateOne(filter, {
    $set: { role: "admin", isBlocked: false, updatedAt: new Date() },
  });

  if (updateResult.matchedCount !== 1) {
    await Promise.all([
      db.collection("sessions").deleteMany({ userId: result.user.id }),
      db.collection("accounts").deleteMany({ userId: result.user.id }),
      users.deleteOne(filter),
    ]);
    throw new Error("Admin user role assignment could not be verified.");
  }

  console.log(`Admin account created successfully (${adminEmail}).`);
}

run()
  .catch((err) => {
    console.error("Admin bootstrap failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.close();
  });
