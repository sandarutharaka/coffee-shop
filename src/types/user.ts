/**
 * User role model for Ember & Bean.
 * Supports "admin" (management portal) and "customer" (storefront account).
 */
export type UserRole = "admin" | "customer";

export interface User {
  id: string;
  fullName: string;
  email: string;
  profilePicture?: string | null;
  address?: string;
  phoneNumber?: string;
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

export type CustomerPermission =
  | "access_customer_account"
  | "view_own_profile"
  | "view_own_orders";

export type RolePermission = AdminPermission | CustomerPermission;

export const ROLE_PERMISSIONS: Record<UserRole, readonly RolePermission[]> = {
  admin: [
    "access_admin_dashboard",
    "add_products",
    "update_products",
    "delete_products",
    "manage_categories",
    "manage_business_settings",
  ],
  customer: [
    "access_customer_account",
    "view_own_profile",
    "view_own_orders",
  ],
};
