import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

export async function openDb() {
  return open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  });
}

export async function initDb() {
  const db = await openDb();
  await db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      before_image_url TEXT NOT NULL,
      after_image_url TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      project_type TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  // Seed initial data if empty
  const projectsCount = await db.get('SELECT COUNT(*) as count FROM projects');
  if (projectsCount.count === 0) {
    await db.exec(`
      INSERT INTO projects (title, category, before_image_url, after_image_url) VALUES 
      ('Korean Invisible Pool', 'pools', 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1000&auto=format&fit=crop', '/images/korean_pool.png'),
      ('Modern Desert Oasis', 'landscapes', '/images/before_backyard.png', '/images/after_backyard.png'),
      ('Luxury BBQ Station', 'outdoor', 'https://images.unsplash.com/photo-1498425121287-21a41e97cfbe?q=80&w=1000&auto=format&fit=crop', '/images/portfolio_kitchen.png');
    `);
  }
}
