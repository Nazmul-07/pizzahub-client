import "server-only";
import { ObjectId } from "mongodb";
import { auth, authDb } from "@/lib/auth";

export interface AdminBootstrapResult {
  created: boolean;
  email: string;
}

/**
 * Idempotently provisions the initial admin account using server-only
 * environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`)
 * and Better Auth's server-side user creation API so passwords are
 * securely hashed.
 */
export async function ensureAdminUser(): Promise<AdminBootstrapResult> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "PizzaHub Admin";

  if (!email || !password) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be configured in server environment variables",
    );
  }

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters long");
  }

  const users = authDb.collection("users");
  const existingUser = await users.findOne({ email });

  if (existingUser) {
    if (existingUser.role !== "admin") {
      await users.updateOne(
        { _id: existingUser._id },
        { $set: { role: "admin", isBlocked: false, updatedAt: new Date() } },
      );
    }
    return { created: false, email };
  }

  const result = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
    },
  });

  if (!result?.user?.id) {
    throw new Error("Failed to create admin user via Better Auth");
  }

  const userFilter = ObjectId.isValid(result.user.id)
    ? {
        $or: [{ _id: new ObjectId(result.user.id) }, { id: result.user.id }],
      }
    : { id: result.user.id };

  await users.updateOne(userFilter, {
    $set: {
      role: "admin",
      isBlocked: false,
      updatedAt: new Date(),
    },
  });

  return { created: true, email };
}
