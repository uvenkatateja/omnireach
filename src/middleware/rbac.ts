/**
 * RBAC Middleware for API Routes
 * Protects API endpoints based on user permissions
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/src/lib/prisma';
import { hasPermission, type Permission, type UserRole } from '@/src/lib/rbac';

export async function requirePermission(
  request: NextRequest,
  permission: Permission
): Promise<{ authorized: boolean; userId?: string; role?: UserRole; error?: NextResponse }> {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return {
        authorized: false,
        error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
      };
    }

    // Fetch user role from database
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (!user) {
      return {
        authorized: false,
        error: NextResponse.json({ error: 'User not found' }, { status: 403 }),
      };
    }

    const userRole = (user.role as UserRole) || 'VIEWER';
    
    if (!hasPermission(userRole, permission)) {
      return {
        authorized: false,
        error: NextResponse.json(
          { error: 'Forbidden: Insufficient permissions' },
          { status: 403 }
        ),
      };
    }

    return {
      authorized: true,
      userId: session.user.id,
      role: userRole,
    };
  } catch (error) {
    return {
      authorized: false,
      error: NextResponse.json({ error: 'Internal server error' }, { status: 500 }),
    };
  }
}
