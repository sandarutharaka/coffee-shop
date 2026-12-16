/**
 * Admin user role model for Ember & Bean management portal.
 * Public website visitors browse the menu and submit contact enquiries
 * without creating accounts.
 */
export type UserRole = "admin";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export type AdminPermission =
  | "access_admin_dashboard"
  | "add_products"
  | "update_products"
  | "delete_products"
  | "manage_categories"
  | "manage_business_settings";

export type RolePermission = AdminPermission;

export const ROLE_PERMISSIONS: Record<UserRole, readonly RolePermission[]> = {
  admin: [
    "access_admin_dashboard",
    "add_products",
    "update_products",
    "delete_products",
    "manage_categories",
    "manage_business_settings",
  ],
};
