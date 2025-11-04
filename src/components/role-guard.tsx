/**
 * Role Guard Component
 * Conditionally renders content based on user permissions
 */

'use client';

import { usePermissions } from '@/src/hooks/use-permissions';
import { type Permission } from '@/src/lib/rbac';
import { ReactNode } from 'react';
import { Shield, ShieldCheck, Eye } from 'lucide-react';

interface RoleGuardProps {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({ permission, children, fallback = null }: RoleGuardProps) {
  const { can } = usePermissions();

  if (!can(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface RoleBadgeProps {
  className?: string;
  showIcon?: boolean;
}

export function RoleBadge({ className = '', showIcon = true }: RoleBadgeProps) {
  const { role } = usePermissions();

  const roleConfig = {
    ADMIN: {
      icon: Shield,
      label: 'Admin',
      color: 'bg-purple-100 text-purple-700 border-purple-300',
      description: 'Full Access',
    },
    EDITOR: {
      icon: ShieldCheck,
      label: 'Editor',
      color: 'bg-blue-100 text-blue-700 border-blue-300',
      description: 'Can Edit',
    },
    VIEWER: {
      icon: Eye,
      label: 'Viewer',
      color: 'bg-gray-100 text-gray-700 border-gray-300',
      description: 'Read Only',
    },
  };

  const config = roleConfig[role];
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border ${config.color} ${className}`}>
      {showIcon && <Icon className="w-3.5 h-3.5" />}
      <span>{config.label}</span>
    </span>
  );
}
