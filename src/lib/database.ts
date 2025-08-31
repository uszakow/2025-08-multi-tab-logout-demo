import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';

let db: Database | null = null;

export async function getDatabase() {
  if (!db) {
    // Ensure the database directory exists
    const dbPath = path.join(process.cwd(), 'app.db');
    const dbDir = path.dirname(dbPath);
    
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    // Initialize tables
    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT DEFAULT 'open',
        priority TEXT DEFAULT 'medium',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
      );
    `);

    // Create a demo user if not exists
    const existingUser = await db.get('SELECT * FROM users WHERE username = ?', ['demo']);
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash('demo123', 10);
      await db.run('INSERT INTO users (username, password) VALUES (?, ?)', ['demo', hashedPassword]);
      
      // Get the demo user ID
      const demoUser = await db.get('SELECT * FROM users WHERE username = ?', ['demo']);
      
      // Add some demo tickets
      const demoTickets = [
        { title: 'Fix login bug', description: 'Users are experiencing issues with login', status: 'open', priority: 'high' },
        { title: 'Update documentation', description: 'Need to update API documentation', status: 'in-progress', priority: 'medium' },
        { title: 'Performance optimization', description: 'Optimize database queries', status: 'open', priority: 'low' },
        { title: 'Security audit', description: 'Conduct security audit for the application', status: 'closed', priority: 'high' },
        { title: 'UI improvements', description: 'Improve user interface based on feedback', status: 'open', priority: 'medium' },
      ];

      for (const ticket of demoTickets) {
        await db.run(
          'INSERT INTO tickets (user_id, title, description, status, priority) VALUES (?, ?, ?, ?, ?)',
          [demoUser.id, ticket.title, ticket.description, ticket.status, ticket.priority]
        );
      }
    }
  }
  return db;
}

export interface User {
  id: number;
  username: string;
  password: string;
  created_at: string;
}

export interface Ticket {
  id: number;
  user_id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
}
