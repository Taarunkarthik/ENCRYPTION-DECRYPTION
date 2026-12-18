export type AppRole = 'admin' | 'user' | 'guest';

/**
 * Roles can come from Supabase app_metadata with arbitrary casing
 * (e.g. "Admin", "ADMIN"), so always compare them in a normalized form.
 */
export const normalizeRole = (role?: string | null): string | null =>
  role ? role.trim().toLowerCase() : null;

export const isAdminRole = (role?: string | null): boolean =>
  normalizeRole(role) === 'admin';
