import "server-only";
import { ObjectId } from "mongodb";
import { auth, authDb } from "@/lib/auth";

export interface AdminBootstrapResult {
  created: boolean;
  email: string;
}

let inFlightBootstrap: Promise<AdminBootstrapResult> | null = null;

function buildUserIdFilter(userId: string) {
  return ObjectId.isValid(userId)
    ? { $or: [{ _id: new ObjectId(userId) }, { id: userId }] }
    : { id: userId };
}

async function cleanupPartialUser(userId: string) {
  const filter = buildUserIdFilter(userId);
  await Promise.all([
    authDb.collection("sessions").deleteMany({ userId }),
    authDb.collection("accounts").deleteMany({ userId }),
    authDb.collection("users").deleteOne(filter),
  ]);
}

async function runAdminBootstrap(): Promise<AdminBootstrapResult> {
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
    if (existingUser.role === "admin") {
      return { created: false, email };
    }

    throw new Error(
      `Cannot bootstrap admin: an account with email ${email} already exists with non-admin role "${String(existingUser.role ?? "unknown")}".`,
    );
  }

  let createdUserId: string | undefined;

  try {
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

    createdUserId = result.user.id;
  } catch (error) {
    // Handle concurrent cross-process bootstrap race safely
    const racedUser = await users.findOne({ email });
    if (racedUser) {
      if (racedUser.role === "admin") {
        return { created: false, email };
      }
      throw new Error(
        `Cannot bootstrap admin: an account with email ${email} already exists with non-admin role "${String(racedUser.role ?? "unknown")}".`,
      );
    }
    throw error;
  }

  try {
    const updateResult = await users.updateOne(
      buildUserIdFilter(createdUserId),
      {
        $set: {
          role: "admin",
          isBlocked: false,
          updatedAt: new Date(),
        },
      },
    );

    if (updateResult.matchedCount !== 1) {
      throw new Error(
        "Admin user role assignment failed: created user record could not be verified.",
      );
    }
  } catch (error) {
    try {
      await cleanupPartialUser(createdUserId);
    } catch (cleanupError) {
      console.error("Admin bootstrap cleanup failed:", cleanupError);
    }

    throw error;
  }

  return { created: true, email };
}

/**
 * Idempotently provisions the initial admin account using server-only
 * environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`)
 * and Better Auth's server-side user creation API so passwords are
 * securely hashed. Never promotes existing non-admin accounts.
 */
export async function ensureAdminUser(): Promise<AdminBootstrapResult> {
  if (inFlightBootstrap) {
    return inFlightBootstrap;
  }

  inFlightBootstrap = runAdminBootstrap().finally(() => {
    inFlightBootstrap = null;
  });

  return inFlightBootstrap;
}
