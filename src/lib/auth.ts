import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { getDatabase, User } from './database';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

export interface AuthUser {
  id: number;
  username: string;
}

export async function authenticateUser(username: string, password: string): Promise<AuthUser | null> {
  const db = await getDatabase();
  const user = await db.get('SELECT * FROM users WHERE username = ?', [username]) as User;
  
  if (!user) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return null;
  }

  return {
    id: user.id,
    username: user.username
  };
}

export function generateToken(user: AuthUser): string {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    return decoded;
  } catch {
    return null;
  }
}

export async function getUserTickets(userId: number) {
  const db = await getDatabase();
  return await db.all('SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC', [userId]);
}
