export function reportError(error: unknown, context: Record<string, unknown> = {}) {
  console.error("Logged Error:", error, context);
}
