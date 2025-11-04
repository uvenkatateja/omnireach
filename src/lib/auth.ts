/**
 * Authentication Utilities
 * Simple session-based auth for demo (can be replaced with BetterAuth)
 */

import { cookies } from 'next/headers';
import { prisma } from './prisma';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.BETTER_AUTH_SECRET || 'development-secret';
const COOKIE_NAME = 'omnireach_session';

export interface SessionUser {
  id: string;
  email: string;
  name?: string;
  role: 'ADMIN' | 'EDITOR' | 'VIEWER';
  teamId?: string;
}

/**
 * Create JWT token for user session
 */
export function createToken(user: SessionUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
}

/**
 * Verify and decode JWT token
 */
export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser;
  } catch {
    return null;
  }
}

/**
 * Get current user from session cookie
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return verifyToken(token);
}

/**
 * Set session cookie
 */
export async function setSessionCookie(user: SessionUser) {
  const token = createToken(user);
  const cookieStore = await cookies();
  
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

/**
 * Clear session cookie
 */
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Authenticate user with email and password
 */
export async function authenticateUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { team: true },
  });

  if (!user || !user.password) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return null;
  }

  const sessionUser: SessionUser = {
    id: user.id,
    email: user.email,
    name: user.name || undefined,
    role: user.role,
    teamId: user.teamId || undefined,
  };

  return sessionUser;
}

/**
 * Register new user
 */
export async function registerUser(data: {
  email: string;
  password: string;
  name?: string;
  teamName?: string;
}) {
  // Check if user exists
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existing) {
    throw new Error('User already exists');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(data.password, 10);

  // Create team if provided
  let team;
  if (data.teamName) {
    team = await prisma.team.create({
      data: {
        name: data.teamName,
        slug: data.teamName.toLowerCase().replace(/\s+/g, '-'),
      },
    });
  }

  // Create user
  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashedPassword,
      name: data.name,
      role: 'ADMIN', // First user is admin
      teamId: team?.id,
    },
  });

  const sessionUser: SessionUser = {
    id: user.id,
    email: user.email,
    name: user.name || undefined,
    role: user.role,
    teamId: user.teamId || undefined,
  };

  return sessionUser;
}

/**
 * Check if user has permission for action
 */
export function hasPermission(user: SessionUser, action: 'read' | 'write' | 'delete'): boolean {
  switch (action) {
    case 'read':
      return true; // All roles can read
    case 'write':
      return user.role === 'ADMIN' || user.role === 'EDITOR';
    case 'delete':
      return user.role === 'ADMIN';
    default:
      return false;
  }
}
