import type { ReactNode } from 'react';

import { checkRolePermission } from '@/features/auth/check-role-permission';
import type { Permission } from '@/features/auth/permissions';
import { useSession } from '@/features/auth/use-session';

export const WithPermissions = (props: {
  permissions: Permission[];
  children?: ReactNode;
  loadingFallback?: ReactNode;
  fallback?: ReactNode;
}) => {
  const session = useSession();
  const userRole = session.data?.user.role;

  if (session.isPending) {
    return props.loadingFallback ?? props.fallback ?? null;
  }

  if (
    !userRole ||
    props.permissions.every(
      (permissions) => !checkRolePermission(userRole, permissions)
    )
  ) {
    return props.fallback ?? null;
  }

  return props.children;
};
