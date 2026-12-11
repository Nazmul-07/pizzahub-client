import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth, authDb } from "@/lib/auth";

const ALLOWED_PUBLIC_ROLES = ["customer", "vendor"] as const;
type PublicRole = (typeof ALLOWED_PUBLIC_ROLES)[number];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildUserIdFilter(userId: string) {
  return ObjectId.isValid(userId)
    ? { $or: [{ _id: new ObjectId(userId) }, { id: userId }] }
    : { id: userId };
}

async function cleanupPartialRegistration(userId: string) {
  await Promise.all([
    authDb.collection("sessions").deleteMany({ userId }),
    authDb.collection("accounts").deleteMany({ userId }),
    authDb.collection("users").deleteOne(buildUserIdFilter(userId)),
  ]);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body" },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { success: false, message: "Invalid registration payload" },
      { status: 400 },
    );
  }

  const { name, email, password, role } = body as Record<string, unknown>;

  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 100
  ) {
    return NextResponse.json(
      { success: false, message: "Name must be between 2 and 100 characters" },
      { status: 400 },
    );
  }

  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return NextResponse.json(
      { success: false, message: "Please provide a valid email address" },
      { status: 400 },
    );
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Password must be between 8 and 128 characters",
      },
      { status: 400 },
    );
  }

  if (role === "admin") {
    return NextResponse.json(
      { success: false, message: "Admin registration is not permitted" },
      { status: 403 },
    );
  }

  if (
    typeof role !== "string" ||
    !ALLOWED_PUBLIC_ROLES.includes(role as PublicRole)
  ) {
    return NextResponse.json(
      { success: false, message: "Role must be either customer or vendor" },
      { status: 400 },
    );
  }

  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();
  const validatedRole = role as PublicRole;

  let createdUserId: string | null = null;
  let createdUserName = trimmedName;
  let createdUserEmail = normalizedEmail;

  try {
    const result = await auth.api.signUpEmail({
      body: {
        name: trimmedName,
        email: normalizedEmail,
        password,
      },
    });

    if (!result?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Registration failed" },
        { status: 500 },
      );
    }

    createdUserId = result.user.id;
    createdUserName = result.user.name;
    createdUserEmail = result.user.email;

    const updateResult = await authDb
      .collection("users")
      .updateOne(buildUserIdFilter(createdUserId), {
        $set: {
          role: validatedRole,
          isBlocked: false,
          ...(validatedRole === "vendor" ? { subscriptionPlan: "free" } : {}),
          updatedAt: new Date(),
        },
      });

    if (updateResult.matchedCount !== 1) {
      await cleanupPartialRegistration(createdUserId);
      return NextResponse.json(
        {
          success: false,
          message: "Failed to assign account role. Registration was rolled back.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully",
        user: {
          id: createdUserId,
          name: createdUserName,
          email: createdUserEmail,
          role: validatedRole,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (createdUserId) {
      await cleanupPartialRegistration(createdUserId).catch(() => null);
      return NextResponse.json(
        {
          success: false,
          message: "Failed to finalize account setup. Please try again.",
        },
        { status: 500 },
      );
    }

    const message =
      error &&
      typeof error === "object" &&
      "message" in error &&
      typeof error.message === "string"
        ? error.message
        : "Failed to create account";

    const status =
      message.toLowerCase().includes("already exists") ||
      message.toLowerCase().includes("duplicate")
        ? 409
        : 400;

    return NextResponse.json({ success: false, message }, { status });
  }
}
