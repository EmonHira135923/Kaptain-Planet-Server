export const sanitizeRole = (role) => {
  const ALLOWED_ROLES = ["admin", "user"];

  if (!ALLOWED_ROLES.includes(role)) {
    throw new Error("Invalid role");
  }

  return role;
};
