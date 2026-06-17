import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function run() {
  const db = await open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  });
  
  // Update the before image for the outdoor category to a very messy backyard
  await db.run("UPDATE projects SET before_image_url = 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=1000&auto=format&fit=crop' WHERE category = 'outdoor'");
  console.log('Database updated successfully');
}

run();
