/**
 * Shared middleware functions
 */

import { Request } from 'express';
import cors from 'cors';
import { verifyIdToken } from './services/auth';

// CORS configuration
export const corsMiddleware = cors({ origin: true });

// Custom error class for authentication errors
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

// Helper to verify auth and extract user ID
export async function authenticateRequest(req: Request): Promise<string> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AuthError('Missing or invalid authorization header');
  }
  
  const idToken = authHeader.split('Bearer ')[1];
  return await verifyIdToken(idToken);
}

// Helper to handle errors
export function handleError(error: unknown): { status: number; message: string } {
  console.error('API Error:', error);
  
  if (error instanceof AuthError) {
    return { status: 401, message: error.message };
  }
  if (error instanceof Error) {
    return { status: 500, message: error.message };
  }
  return { status: 500, message: 'Internal server error' };
}
