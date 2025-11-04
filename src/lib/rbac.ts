/**
 * Role-Based Access Control (RBAC)
 * Defines permissions for Admin, Editor, and Viewer roles
 */

export type UserRole = 'ADMIN' | 'EDITOR' | 'VIEWER';

export type Permission =
  // Message permissions
  | 'messages:send'
  | 'messages:read'
  | 'messages:delete'
  | 'messages:schedule'
  | 'messages:forward'
  // Contact permissions
  | 'contacts:create'
  | 'contacts:read'
  | 'contacts:update'
  | 'contacts:delete'
  // Note permissions
  | 'notes:create'
  | 'notes:read'
  | 'notes:update'
  | 'notes:delete'
  | 'notes:read-private' // Can read private notes
  | 'notes:create-private' // Can create private notes
  // Analytics permissions
  | 'analytics:read'
  // Team/Settings permissions
  | 'team:read'
  | 'team:update'
  | 'users:manage'
  | 'integrations:manage';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  ADMIN: [
    // Full access to everything
    'messages:send',
    'messages:read',
    'messages:delete',
    'messages:schedule',
    'messages:forward',
    'contacts:create',
    'contacts:read',
    'contacts:update',
    'contacts:delete',
    'notes:create',
    'notes:read',
    'notes:update',
    'notes:delete',
    'notes:read-private',
    'notes:create-private',
    'analytics:read',
    'team:read',
    'team:update',
    'users:manage',
    'integrations:manage',
  ],
  EDITOR: [
    // Can send messages and manage contacts/notes
    'messages:send',
    'messages:read',
    'messages:schedule',
    'messages:forward',
    'contacts:create',
    'contacts:read',
    'contacts:update',
    'notes:create',
    'notes:read',
    'notes:update',
    'notes:create-private',
    'analytics:read',
    'team:read',
  ],
  VIEWER: [
    // Read-only access
    'messages:read',
    'contacts:read',
    'notes:read',
    'analytics:read',
    'team:read',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}

export function canSendMessages(role: UserRole): boolean {
  return hasPermission(role, 'messages:send');
}

export function canManageContacts(role: UserRole): boolean {
  return hasAllPermissions(role, ['contacts:create', 'contacts:update', 'contacts:delete']);
}

export function canManageNotes(role: UserRole): boolean {
  return hasAllPermissions(role, ['notes:create', 'notes:update']);
}

export function canManageTeam(role: UserRole): boolean {
  return hasPermission(role, 'users:manage');
}

export function getRoleDescription(role: UserRole): string {
  const descriptions = {
    ADMIN: 'Full access to all features, settings, and user management',
    EDITOR: 'Can send messages, manage contacts, and add notes',
    VIEWER: 'Read-only access to messages, contacts, and analytics',
  };
  return descriptions[role];
}
