import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth, authDb } from "@/lib/auth";

const ALLOWED_PUBLIC_ROLES = ["customer", "vendor"] as const;
type PublicRole = (typeof ALLOWED_PUBLIC_ROLES)[number];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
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

  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { success: false, message: "Password must be between 8 and 128 characters" },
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

    const userFilter = ObjectId.isValid(result.user.id)
      ? {
          $or: [
            { _id: new ObjectId(result.user.id) },
            { id: result.user.id },
          ],
        }
      : { id: result.user.id };

    await authDb.collection("users").updateOne(userFilter, {
      $set: {
        role: validatedRole,
        isBlocked: false,
        ...(validatedRole === "vendor" ? { subscriptionPlan: "free" } : {}),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully",
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          role: validatedRole,
        },
      },
      { status: 201 },
    );
  } catch (error) {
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
