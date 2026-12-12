export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  try {
    const { ensureAdminUser } = await import("@/lib/admin-bootstrap");
    const result = await ensureAdminUser();

    if (result.created) {
      console.info("Initial admin account created successfully.");
    } else {
      console.info("Initial admin account already exists.");
    }
  } catch (error) {
    console.error("Initial admin bootstrap failed during server startup.");
    throw error;
  }
}
