/**
 * Core User & Authentication Data Models for Aluma
 *
 * Strictly matches backend database schema:
 * - Roles: 'student' | 'alumni' | 'admin'
 * - Lowercase field naming (firstname, lastname, profilepic, isVerified, etc.)
 * - Authentication is cookie-based (httpOnly), so no token is handled in JS
 */

export type UserRole = 'student' | 'alumni' | 'admin';

export interface Availability {
  day_of_week: string;
  time_slot: string;
}

export interface User {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
  profilepic?: string | null;
  industry?: string | null;
  bio?: string | null;
  date_of_graduation?: string | null;
  availability?: Availability[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RegisterPayload {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role?: UserRole;
  date_of_graduation?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  message?: string;
  user?: User;
  users?: User[];
}
