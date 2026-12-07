import { authClient } from '@/features/auth/client';
import { isRole } from '@/features/auth/permissions';
import type { Permission } from '@/features/auth/permissions';

/** Check the permissions of a user role, `false` for a missing or unknown role */
export const checkRolePermission = (
  role: string | null | undefined,
  permissions: Permission
) =>
  isRole(role) && authClient.admin.checkRolePermission({ role, permissions });
