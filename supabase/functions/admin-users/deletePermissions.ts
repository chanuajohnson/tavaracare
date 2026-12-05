export function requireAdmin(role: { role: string } | null, error: unknown) {
  if (error || role?.role !== "admin") throw new Error("Forbidden: admin only");
}

export function requireDeletableTarget(callerId: string, targetId: string, targetRole: { role: string } | null) {
  if (targetId === callerId) throw new Error("You cannot delete your own account");
  if (targetRole?.role === "admin") throw new Error("Cannot delete admin users");
}