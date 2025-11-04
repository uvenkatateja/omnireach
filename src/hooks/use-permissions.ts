/**
 * React Hook for Permission Checks
 * Use this in components to check user permissions
 */

import { useSession } from '@/lib/auth-client';
import { hasPermission, type Permission, type UserRole } from '@/src/lib/rbac';
import { useEffect, useState } from 'react';

export function usePermissions() {
  const { data: session } = useSession();
  const [userRole, setUserRole] = useState<UserRole>('VIEWER');

  useEffect(() => {
    // Try to get role from session first
    if (session?.user?.role) {
      setUserRole(session.user.role as UserRole);
    } else if (session?.user?.email) {
      // Fallback: fetch role from API if not in session
      fetch('/api/user/role')
        .then(res => res.json())
        .then(data => {
          if (data.role) {
            setUserRole(data.role as UserRole);
          }
        })
        .catch(() => {
          // If fetch fails, keep default VIEWER
        });
    }
  }, [session]);

  const can = (permission: Permission): boolean => {
    return hasPermission(userRole, permission);
  };

  return {
    role: userRole,
    can,
    canSendMessages: can('messages:send'),
    canManageContacts: can('contacts:update'),
    canManageNotes: can('notes:create'),
    canManageTeam: can('users:manage'),
    isAdmin: userRole === 'ADMIN',
    isEditor: userRole === 'EDITOR',
    isViewer: userRole === 'VIEWER',
  };
}
